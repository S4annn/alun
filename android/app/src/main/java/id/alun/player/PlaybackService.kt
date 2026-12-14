package id.alun.player

import android.net.Uri
import androidx.media3.common.*
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.*
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.DefaultLoadControl
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import java.io.IOException

@androidx.annotation.OptIn(UnstableApi::class)
class PlaybackService : MediaSessionService() {
    // Service and Capacitor plugin run in the same process, on the main thread.
    companion object {
        // Never combine byte ranges from different encodings.
        fun streamKey(id:String,url:String):String {
            val hash=java.security.MessageDigest.getInstance("SHA-256").digest(url.toByteArray())
            return id+"."+android.util.Base64.encodeToString(hash,android.util.Base64.NO_WRAP)
        }
        // Reuse the same cache key and URL as regular playback. A miss or an
        // unavailable network simply leaves the regular playback path in charge.
        private val preloader=java.util.concurrent.ThreadPoolExecutor(
            0,1,10,java.util.concurrent.TimeUnit.SECONDS,
            java.util.concurrent.ArrayBlockingQueue(1),
            java.util.concurrent.ThreadPoolExecutor.DiscardOldestPolicy()
        )
        fun prime(context:android.content.Context,id:String){
            val disk=cache ?: return
            val app=context.applicationContext
            if(!id.matches(Regex("[a-zA-Z0-9_-]{11}")))return
            fun available():Boolean{
                val manager=app.getSystemService(android.net.ConnectivityManager::class.java)
                return disk===cache && PlaybackOptions.wifi(app) && !manager.isActiveNetworkMetered &&
                    app.getSharedPreferences("audio",MODE_PRIVATE).getBoolean("warmChart",true)
            }
            preloader.execute {
                runCatching {
                    if(!available()||OfflineMusic.local(app,id)!=null)return@execute
                    val url=AudioSource.resolve(id)
                    val key=streamKey(id,url)
                    val limit=96*1024
                    if(!available()||disk.isCached(key,0,limit.toLong()))return@execute
                    val source=androidx.media3.datasource.cache.CacheDataSource.Factory().setCache(disk)
                        .setUpstreamDataSourceFactory(DefaultDataSource.Factory(app)).createDataSource()
                    try {
                        source.open(DataSpec.Builder().setUri(url).setKey(key).build())
                        val buffer=ByteArray(16384)
                        var left=limit
                        while(left>0&&available()){
                            val n=source.read(buffer,0,minOf(left,buffer.size))
                            if(n<=0)break
                            left-=n
                        }
                    }finally{source.close()}
                }
            }
        }
        private val clock=android.os.Handler(android.os.Looper.getMainLooper())
        internal var active:Player?=null
            private set
        @Volatile var cache:androidx.media3.datasource.cache.SimpleCache?=null
            private set
        private var fading=false
        private val fadeTick=object:Runnable{
            override fun run(){
                val p=active ?: return
                val left=timerEnd-System.currentTimeMillis()
                if(left<=0)return
                if(left<=30000 && fadePrefs?.getBoolean("fade",false)==true){
                    p.volume=(left/30000f).coerceIn(0f,1f)
                    fading=true
                }
                clock.postDelayed(this,if(left>30000)left-30000 else 250)
            }
        }
        private var fadePrefs:android.content.SharedPreferences?=null
        private fun clearFade(){
            clock.removeCallbacks(fadeTick)
            if(fading)active?.volume=1f
            fading=false
        }
        private var sectionStart=0L
        private var sectionEnd=0L
        private val sectionTick=object:Runnable {
            override fun run(){
                val p=active ?: return
                if(sectionEnd==0L)return
                if(p.isPlaying && p.currentPosition>=sectionEnd)p.seekTo(sectionStart)
                clock.postDelayed(this,if(p.isPlaying)100L else 500L)
            }
        }
        fun setSection(vid:String?=null,start:Long=0,end:Long=0){
            if(end>0)require(active?.currentMediaItem?.mediaId==vid && start>=0 && end-start>=2000)
            clock.removeCallbacks(sectionTick)
            sectionStart=start
            sectionEnd=end
            if(end>0)clock.post(sectionTick)
        }
        var timerEnd=0L
            private set
        var timerMode="off"
            private set
        private val stop=Runnable {
            active?.pause()
            clearFade()
            timerEnd=0L
            timerMode="off"
        }
        fun timer(end:Long,mode:String) {
            clock.removeCallbacks(stop)
            clearFade()
            if(end>0)clock.post(fadeTick)
            timerEnd=end
            timerMode=mode
            if(end>0)clock.postDelayed(stop,(end-System.currentTimeMillis()).coerceAtLeast(0))
        }
    }

    private lateinit var session: MediaSession
    private var refreshed = false
    private lateinit var transitions: TrackMix

    override fun onCreate() {
        super.onCreate()
        fadePrefs=getSharedPreferences("audio",MODE_PRIVATE)
        val app=applicationContext
        AudioSource.network={ PlaybackOptions.quality(app) }
        val limit=getSharedPreferences("audio",MODE_PRIVATE).getInt("cacheMB",128)
        val direct=DefaultDataSource.Factory(this)
        val sourceFactory:DataSource.Factory=if(limit==0)direct else {
            val disk=androidx.media3.datasource.cache.SimpleCache(
                java.io.File(cacheDir,"stream-parts"),
                androidx.media3.datasource.cache.LeastRecentlyUsedCacheEvictor(limit*1024L*1024L),
                androidx.media3.database.StandaloneDatabaseProvider(app))
            cache=disk
            androidx.media3.datasource.cache.CacheDataSource.Factory().setCache(disk)
                .setUpstreamDataSourceFactory(direct)
                .setFlags(androidx.media3.datasource.cache.CacheDataSource.FLAG_IGNORE_CACHE_ON_ERROR)
        }
        val streams = ResolvingDataSource.Factory(sourceFactory) { spec ->
            if (spec.uri.scheme != "alun") spec else {
                val id = spec.uri.lastPathSegment ?: throw IOException("Missing track")
                val source = try {
                    Uri.parse(AudioSource.resolve(id))
                } catch (e: Exception) { throw IOException("No public audio available", e) }
                spec.withUri(source).buildUpon().setKey(streamKey(id,source.toString())).build()
            }
        }
        fun newPlayer(primary:Boolean):ExoPlayer {
            val renderers = object:androidx.media3.exoplayer.DefaultRenderersFactory(this){
                override fun buildAudioSink(context:android.content.Context,enableFloatOutput:Boolean,enableAudioTrackPlaybackParams:Boolean) =
                    androidx.media3.exoplayer.audio.DefaultAudioSink.Builder(context)
                        .setEnableFloatOutput(enableFloatOutput)
                        .setAudioProcessors(arrayOf(StereoProcessor(context))).build()
            }.setEnableAudioFloatOutput(PlaybackOptions.enabled(this,"floatOutput"))
            return ExoPlayer.Builder(this,renderers)
                // Reduce initial startup latency, retain the normal buffer after a stall.
                .setLoadControl(DefaultLoadControl.Builder()
                    .setBufferDurationsMs(50_000,50_000,300,2_500).build())
                .setMediaSourceFactory(DefaultMediaSourceFactory(streams))
                .setAudioAttributes(AudioAttributes.DEFAULT,primary)
                .setHandleAudioBecomingNoisy(true)
                .setWakeMode(C.WAKE_MODE_LOCAL)
                .build()
        }
        val player=newPlayer(true)
        fun observe(player:ExoPlayer){
            player.addListener(object : Player.Listener {
                override fun onEvents(player: Player, events: Player.Events) {
                    if(player===active && events.containsAny(Player.EVENT_PLAY_WHEN_READY_CHANGED,
                        Player.EVENT_TIMELINE_CHANGED,Player.EVENT_MEDIA_ITEM_TRANSITION,Player.EVENT_REPEAT_MODE_CHANGED))
                        PlaybackWidget.refresh(this@PlaybackService)
                    if (!player.isPlaying || !(events.contains(Player.EVENT_IS_PLAYING_CHANGED) ||
                        events.contains(Player.EVENT_MEDIA_ITEM_TRANSITION) ||
                        events.contains(Player.EVENT_TIMELINE_CHANGED))) return
                    val index = player.nextMediaItemIndex
                    if (index == C.INDEX_UNSET || index == player.currentMediaItemIndex) return
                    val next = player.getMediaItemAt(index)
                    if (next.localConfiguration?.uri?.scheme == "alun") AudioSource.warm(next.mediaId)
                }
                override fun onAudioSessionIdChanged(audioSessionId: Int) {
                    SessionEqualizer.attach(audioSessionId)
                    PlaybackOptions.effect(applicationContext,audioSessionId)
                }
                override fun onMediaItemTransition(item: MediaItem?,reason: Int) {
                    setSection()
                    refreshed=false
                }
                override fun onPlayerError(error: PlaybackException) {
                    // A previously playable URL can expire while paused. Refresh it only once.
                    val http=generateSequence<Throwable>(error){it.cause}
                        .filterIsInstance<HttpDataSource.InvalidResponseCodeException>().firstOrNull()
                    val current=player.currentMediaItem ?: return
                    if (current.localConfiguration?.uri?.scheme != "alun") return
                    AudioSource.invalidate(current.mediaId)
                    if (!refreshed && http?.responseCode == 403) {
                        refreshed=true
                        player.prepare()
                    }
                }
            })
            SessionEqualizer.attach(player.audioSessionId)
            active=player
            PlaybackWidget.refresh(this)
            PlaybackOptions.player=player
            PlaybackOptions.applyOutput(this,player)
        }
        observe(player)
        session=MediaSession.Builder(this,player).build()
        transitions=TrackMix(player,clock,requireNotNull(fadePrefs),
            blocked={ sectionEnd>0 || timerMode!="off" || timerEnd>0 },
            create={ newPlayer(false) },
            promote={ next ->
                refreshed=false
                next.setAudioAttributes(AudioAttributes.DEFAULT,true)
                observe(next)
                session.setPlayer(next)
            })
        transitions.start()
    }
    override fun onGetSession(controllerInfo:MediaSession.ControllerInfo)=session
    override fun onTaskRemoved(rootIntent:android.content.Intent?){
        if(PlaybackOptions.enabled(this,"stopClose")){
            session.player.pause()
            stopSelf()
        }else super.onTaskRemoved(rootIntent)
    }
    override fun onDestroy() {
        if(::transitions.isInitialized)transitions.close()
        AudioSource.network={"best"}
        PlaybackOptions.player=null
        PlaybackOptions.effect(this,0)
        fadePrefs=null
        timer(0,"off")
        setSection()
        active=null
        PlaybackWidget.refresh(this)
        SessionEqualizer.attach(0)
        session.player.release()
        val disk=cache
        cache=null
        disk?.release()
        session.release()
        super.onDestroy()
    }
}

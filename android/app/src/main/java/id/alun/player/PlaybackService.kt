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
        private val clock=android.os.Handler(android.os.Looper.getMainLooper())
        private var active:Player?=null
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
            timerEnd=0L
            timerMode="off"
        }
        fun timer(end:Long,mode:String) {
            clock.removeCallbacks(stop)
            timerEnd=end
            timerMode=mode
            if(end>0)clock.postDelayed(stop,(end-System.currentTimeMillis()).coerceAtLeast(0))
        }
    }

    private lateinit var session: MediaSession
    private var refreshed = false

    override fun onCreate() {
        super.onCreate()
        val streams = ResolvingDataSource.Factory(DefaultDataSource.Factory(this)) { spec ->
            if (spec.uri.scheme != "alun") spec else {
                val id = spec.uri.lastPathSegment ?: throw IOException("Missing track")
                val source = try {
                    Uri.parse(AudioSource.resolve(id))
                } catch (e: Exception) { throw IOException("No public audio available", e) }
                spec.withUri(source)
            }
        }
        val player = ExoPlayer.Builder(this)
            // Reduce initial startup latency, retain the normal buffer after a stall.
            .setLoadControl(DefaultLoadControl.Builder()
                .setBufferDurationsMs(50_000,50_000,500,5_000).build())
            .setMediaSourceFactory(DefaultMediaSourceFactory(streams))
            .setAudioAttributes(AudioAttributes.DEFAULT,true)
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_LOCAL)
            .build()
        player.addListener(object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) {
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
        session=MediaSession.Builder(this,player).build()
    }
    override fun onGetSession(controllerInfo:MediaSession.ControllerInfo)=session
    override fun onDestroy() {
        timer(0,"off")
        setSection()
        active=null
        SessionEqualizer.attach(0)
        session.player.release()
        session.release()
        super.onDestroy()
    }
}

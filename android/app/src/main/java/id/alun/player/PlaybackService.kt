package id.alun.player

import android.net.Uri
import androidx.media3.common.*
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.*
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import java.io.IOException

@androidx.annotation.OptIn(UnstableApi::class)
class PlaybackService : MediaSessionService() {
    private lateinit var session: MediaSession
    @Volatile private var cached: Pair<String,Uri>? = null
    private var refreshed = false

    override fun onCreate() {
        super.onCreate()
        val streams = ResolvingDataSource.Factory(DefaultHttpDataSource.Factory()) { spec ->
            if (spec.uri.scheme != "alun") spec else {
                val id = spec.uri.lastPathSegment ?: throw IOException("Missing track")
                val source = cached?.takeIf { it.first == id }?.second ?: try {
                    Uri.parse(AudioSource.resolve(id)).also { cached = id to it }
                } catch (e: Exception) { throw IOException("No public audio available", e) }
                spec.withUri(source)
            }
        }
        val player = ExoPlayer.Builder(this)
            .setMediaSourceFactory(DefaultMediaSourceFactory(streams))
            .setAudioAttributes(AudioAttributes.DEFAULT,true)
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_LOCAL)
            .build()
        player.addListener(object : Player.Listener {
            override fun onAudioSessionIdChanged(audioSessionId: Int) {
                SessionEqualizer.attach(audioSessionId)
            }
            override fun onMediaItemTransition(item: MediaItem?,reason: Int) {
                refreshed=false
            }
            override fun onPlayerError(error: PlaybackException) {
                // A previously playable URL can expire while paused. Refresh it only once.
                val http=generateSequence<Throwable>(error){it.cause}
                    .filterIsInstance<HttpDataSource.InvalidResponseCodeException>().firstOrNull()
                if (!refreshed && cached != null && http?.responseCode == 403) {
                    refreshed=true
                    cached=null
                    player.prepare()
                }
            }
        })
        SessionEqualizer.attach(player.audioSessionId)
        session=MediaSession.Builder(this,player).build()
    }
    override fun onGetSession(controllerInfo:MediaSession.ControllerInfo)=session
    override fun onDestroy() {
        SessionEqualizer.attach(0)
        session.player.release()
        session.release()
        super.onDestroy()
    }
}

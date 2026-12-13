package id.alun.player

import android.app.Activity
import android.content.Intent
import androidx.activity.result.ActivityResult
import com.getcapacitor.annotation.ActivityCallback
import android.content.ComponentName
import android.media.AudioManager
import androidx.core.content.ContextCompat
import androidx.media3.common.*
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.getcapacitor.*
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name="AlunAudio")
class AlunAudio : Plugin() {
    @PluginMethod
    fun downloads(call:PluginCall) {
        OfflineMusic.update(context,call)
    }

    private val controller by lazy {
        val token = SessionToken(context,ComponentName(context,PlaybackService::class.java))
        MediaController.Builder(context,token).buildAsync()
    }
    private var started=false
    private fun run(call:PluginCall, action:(MediaController)->Unit) {
        bridge.executeOnMainThread {
            started=true
            controller.addListener({
                try { action(controller.get()) }
                catch (e:Exception) { call.reject("Playback unavailable",e) }
            },ContextCompat.getMainExecutor(context))
        }
    }

    @PluginMethod
    fun saveLibrary(call: PluginCall) {
        val content = call.getString("content")
        if (content == null || content.toByteArray().size > 5_000_000) {
            call.reject("Invalid backup size")
            return
        }
        val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "application/json"
            putExtra(Intent.EXTRA_TITLE, "koleksi-alun.json")
        }
        startActivityForResult(call, intent, "writeLibrary")
    }

    @ActivityCallback
    private fun writeLibrary(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        val uri = result.data?.data
        if (result.resultCode != Activity.RESULT_OK || uri == null) {
            call.resolve()
            return
        }
        bridge.execute {
            try {
                val content = requireNotNull(call.getString("content"))
                requireNotNull(context.contentResolver.openOutputStream(uri, "wt")).use {
                    it.write(content.toByteArray())
                }
                val state = JSObject()
                state.put("saved", true)
                call.resolve(state)
            } catch (e: Exception) {
                call.reject("Cannot save backup", e)
            }
        }
    }

    // A read never changes the system volume, even on first launch or route changes.
    @PluginMethod
    fun mediaVolume(call: PluginCall) {
        try {
            val manager = context.getSystemService(AudioManager::class.java)
            val stream = AudioManager.STREAM_MUSIC
            val max = manager.getStreamMaxVolume(stream)
            val min = if (android.os.Build.VERSION.SDK_INT >= 28) manager.getStreamMinVolume(stream) else 0
            val fixed = manager.isVolumeFixed || max <= min
            call.getInt("level")?.let {
                if (!fixed) manager.setStreamVolume(stream, it.coerceIn(min, max), 0)
            }
            val result = JSObject()
            result.put("min", min)
            result.put("max", max)
            result.put("fixed", fixed)
            result.put("level", manager.getStreamVolume(stream))
            call.resolve(result)
        } catch (e: Exception) {
            call.reject("Media volume unavailable", e)
        }
    }

    @PluginMethod
    fun command(call:PluginCall)=run(call){ p ->
        val value=call.getDouble("value") ?: 0.0
        when(call.getString("action")){
            "section" -> PlaybackService.setSection(call.getString("vid"), value.toLong(), call.getInt("end")?.toLong() ?: 0)
            "timer" -> PlaybackService.timer(value.toLong(),call.getString("mode") ?: "off")
            "warm" -> AudioSource.warm(call.getString("vid").orEmpty())
            "load","edit" -> {
                val queue=requireNotNull(call.getArray("tracks"))
                val items=(0 until queue.length()).map { i ->
                    val song=queue.getJSONObject(i)
                    val id=song.getString("vid")
                    require(id.matches(Regex("[a-zA-Z0-9_-]{11}")))
                    val direct=OfflineMusic.local(context,id)?.let { android.net.Uri.fromFile(it).toString() }
                        ?: song.optString("audioUrl").takeIf { it.startsWith("https://") }
                    val meta=MediaMetadata.Builder().setTitle(song.getString("title"))
                        .setArtist(song.getString("artist")).build()
                    MediaItem.Builder().setMediaId(id).setUri(direct ?: "alun://track/$id")
                        .setMediaMetadata(meta).build()
                }
                val index=call.getInt("index") ?: 0
                if(call.getString("action")=="edit" && p.currentMediaItem?.mediaId==items[index].mediaId){
                    p.replaceMediaItems(p.currentMediaItemIndex+1,p.mediaItemCount,items.drop(index+1))
                    p.replaceMediaItems(0,p.currentMediaItemIndex,items.take(index))
                    call.resolve()
                    return@run
                }
                p.setMediaItems(items,index,value.toLong())
                p.prepare()
                p.play()
            }
            "play" -> { if(p.playbackState==Player.STATE_IDLE)p.prepare();p.play() }
            "pause" -> p.pause()
            "seek" -> p.seekTo(value.toLong())
            "volume" -> p.volume=value.toFloat().coerceIn(0f,1f)
            "eq" -> {
                val levels=requireNotNull(call.getArray("levels"))
                SessionEqualizer.update(List(6){levels.getInt(it).coerceIn(-12,12)})
            }
            "speed" -> p.setPlaybackSpeed(value.toFloat())
            "repeat" -> p.repeatMode=when(call.getString("mode")){
                "one" -> Player.REPEAT_MODE_ONE
                "all" -> Player.REPEAT_MODE_ALL
                else -> Player.REPEAT_MODE_OFF
            }
            else -> error("Unknown command")
        }
        call.resolve()
    }
    @PluginMethod
    fun status(call:PluginCall)=run(call){ p ->
        val state=JSObject()
        state.put("vid",p.currentMediaItem?.mediaId.orEmpty())
        state.put("index",p.currentMediaItemIndex)
        state.put("position",p.currentPosition)
        state.put("duration",p.duration.coerceAtLeast(0))
        state.put("buffered",p.bufferedPosition)
        state.put("playing",p.isPlaying)
        state.put("loading",p.playbackState==Player.STATE_BUFFERING)
        state.put("ended",p.playbackState==Player.STATE_ENDED)
        state.put("timerEnd",PlaybackService.timerEnd)
        state.put("timerMode",PlaybackService.timerMode)
        state.put("equalizer",SessionEqualizer.status)
        state.put("error",p.playerError!=null)
        call.resolve(state)
    }
    override fun handleOnDestroy() {
        if(started)MediaController.releaseFuture(controller)
        super.handleOnDestroy()
    }
}

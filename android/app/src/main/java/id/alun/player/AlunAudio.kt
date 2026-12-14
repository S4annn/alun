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
    private val catalog=java.util.concurrent.Executors.newFixedThreadPool(2)

    @PluginMethod
    fun recordings(call:PluginCall){
        val query=call.getString("query")?.trim().orEmpty()
        if(query.length !in 2..100){call.reject("Invalid query");return}
        catalog.execute {
            try {
                val items=JSArray()
                for(track in AudioSource.recordings(query)){
                    val id=android.net.Uri.parse(track.url).getQueryParameter("v") ?: continue
                    if(!id.matches(Regex("[a-zA-Z0-9_-]{11}")))continue
                    val item=JSObject()
                    item.put("id",id)
                    item.put("name",track.name)
                    item.put("artist",track.uploaderName)
                    item.put("seconds",track.duration)
                    item.put("image",track.thumbnails.lastOrNull()?.url.orEmpty())
                    items.put(item)
                }
                call.resolve(JSObject().put("items",items))
            }catch(e:Exception){call.reject("Music search unavailable")}
        }
    }

    @PluginMethod
    fun openAccount(call:PluginCall){
        try{
            val uri=android.net.Uri.parse(requireNotNull(call.getString("url")))
            require(uri.scheme=="https" && uri.host?.endsWith(".supabase.co")==true && uri.userInfo==null)
            activity.startActivity(Intent(Intent.ACTION_VIEW,uri))
            call.resolve()
        }catch(e:Exception){call.reject("Account provider unavailable")}
    }
    @PluginMethod
    fun accountCode(call:PluginCall){
        bridge.executeOnMainThread {
            val uri=activity.intent.data
            val result=JSObject()
            if(uri?.scheme=="id.alun.player" && uri.host=="login" && uri.path=="/complete"){
                result.put("code",uri.getQueryParameter("code")?.take(1024))
                activity.intent.data=null
            }
            call.resolve(result)
        }
    }
    @PluginMethod
    fun pickMusic(call:PluginCall){
        val intent=Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type="audio/*"
            putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true)
        }
        startActivityForResult(call,intent,"importMusic")
    }
    @ActivityCallback
    private fun importMusic(call:PluginCall?,result:ActivityResult){
        if(call==null)return
        val data=result.data
        if(result.resultCode!=Activity.RESULT_OK||data==null){call.resolve();return}
        val selected=linkedSetOf<android.net.Uri>()
        data.data?.let {selected.add(it)}
        data.clipData?.let { clips ->
            for(i in 0 until clips.itemCount)clips.getItemAt(i).uri?.let {selected.add(it)}
        }
        if(selected.size>50){call.reject("Limit 50");return}
        val app=context.applicationContext
        java.util.concurrent.Executors.newSingleThreadExecutor().apply {
            execute {
                var added=0
                var errors=0
                for(uri in selected){
                    try { if(OfflineMusic.importDocument(app,uri))added++ }
                    catch(_:Exception){errors++}
                }
                call.resolve(JSObject().put("added",added).put("failed",errors))
            }
            shutdown()
        }
    }
    @PluginMethod
    fun downloads(call:PluginCall) {
        OfflineMusic.update(context,call){ id,percent ->
            notifyListeners("downloadProgress",JSObject().apply {
                put("id",id)
                put("percent",percent)
            })
        }
    }

    @PluginMethod
    @androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
    fun cacheInfo(call:PluginCall){
        bridge.execute {
            try{
                val disk=PlaybackService.cache
                if(call.getBoolean("clear",false)==true){
                    if(disk!=null)disk.keys.forEach { disk.removeResource(it) }
                    else androidx.media3.datasource.cache.SimpleCache.delete(java.io.File(context.cacheDir,"stream-parts"),androidx.media3.database.StandaloneDatabaseProvider(context))
                }
                val result=JSObject()
                result.put("size",disk?.cacheSpace ?: 0L)
                val ids=com.getcapacitor.JSArray()
                disk?.keys?.map{it.substringBefore(".")}?.distinct()?.filter{it.matches(Regex("[a-zA-Z0-9_-]{11}"))}?.forEach{ids.put(it)}
                result.put("ids",ids)
                call.resolve(result)
            }catch(e:Exception){call.reject("Cache unavailable")}
        }
    }
    @PluginMethod
    fun clearWebCache(call:PluginCall){
        bridge.executeOnMainThread { bridge.webView.clearCache(true);call.resolve() }
    }
    @PluginMethod
    fun changeIcon(call:PluginCall){
        val chosen=call.getString("name")
        val styles=listOf("Default","Mono","Pearl","Ruby","Dusk","Lagoon","Lilac","Solar","Ink","Forest","Ice","Coral")
        if(chosen !in styles){call.reject("Invalid icon");return}
        try{
            val pm=context.packageManager
            // Enable first to keep a launcher entry on every supported Android version.
            for(style in styles.sortedBy { it!=chosen }){
                val component=ComponentName(context,context.packageName+".Launcher"+style)
                pm.setComponentEnabledSetting(component,if(style==chosen)android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED else android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED,android.content.pm.PackageManager.DONT_KILL_APP)
            }
            call.resolve()
        }catch(e:Exception){call.reject("Icon unavailable")}
    }
    @PluginMethod
    fun networkInfo(call:PluginCall){
        val manager=context.getSystemService(android.net.ConnectivityManager::class.java)
        val wifi=PlaybackOptions.wifi(context)
        val caps=manager.getNetworkCapabilities(manager.activeNetwork)
        val online=caps?.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED)==true
        call.resolve(JSObject().put("wifi",wifi).put("online",online)
            .put("unmeteredWifi",online && wifi && !manager.isActiveNetworkMetered))
    }

    @PluginMethod
    fun options(call:PluginCall){
        bridge.executeOnMainThread {
            try {
                val data=call.getObject("settings")
                val result=PlaybackOptions.configure(context,data)
                val w=activity.window
                if(data!=null){
                    val attrs=w.attributes
                    attrs.preferredRefreshRate=if(data.optBoolean("fast"))
                        activity.windowManager.defaultDisplay.supportedModes.maxOf { it.refreshRate } else 0f
                    w.attributes=attrs
                }
                val bars=androidx.core.view.WindowCompat.getInsetsController(w,w.decorView)
                val type=androidx.core.view.WindowInsetsCompat.Type.statusBars()
                if(call.getBoolean("expanded",false)==true && PlaybackOptions.enabled(context,"hideBars"))bars.hide(type)
                else bars.show(type)
                call.resolve(result)
            } catch(e:Exception){call.reject("Playback setting unavailable",e)}
        }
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

    @PluginMethod
    fun castOriginal(call:PluginCall){
        val file=OfflineMusic.originalName(call.getString("vid").orEmpty())
        if(file==null){call.reject("Unavailable");return}
        activity.runOnUiThread {
            CastSender.show(activity,call,file)
        }
    }
    @PluginMethod
    fun castSettings(call:PluginCall){
        activity.runOnUiThread {
            try{
                activity.startActivity(Intent(android.provider.Settings.ACTION_CAST_SETTINGS))
                call.resolve()
            }catch(_:Exception){call.reject("Cast unavailable")}
        }
    }
    @PluginMethod
    fun outputPanel(call: PluginCall) {
        activity.runOnUiThread {
            try {
                if(call.getBoolean("open",false)==true){
                    val action=if(android.os.Build.VERSION.SDK_INT>=29) android.provider.Settings.Panel.ACTION_VOLUME
                        else android.provider.Settings.ACTION_SOUND_SETTINGS
                    activity.startActivity(android.content.Intent(action))
                }
                val router=context.getSystemService(android.media.MediaRouter::class.java)
                val route=router.getSelectedRoute(android.media.MediaRouter.ROUTE_TYPE_LIVE_AUDIO)
                call.resolve(JSObject().apply { put("name",route.name.toString()) })
            } catch(e:Exception){call.reject("Audio panel unavailable",e)}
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
            "prime" -> PlaybackService.prime(context,call.getString("vid").orEmpty())
            "warm" -> AudioSource.warm(call.getString("vid").orEmpty())
            "load","edit" -> {
                val queue=requireNotNull(call.getArray("tracks"))
                val items=(0 until queue.length()).map { i ->
                    val song=queue.getJSONObject(i)
                    val id=song.getString("vid")
                    require(id.matches(Regex("[a-zA-Z0-9_-]{11}"))||OfflineMusic.personal(id))
                    val direct=OfflineMusic.local(context,id)?.let { android.net.Uri.fromFile(it).toString() }
                        ?: if(OfflineMusic.personal(id))error("Missing imported audio") else song.optString("audioUrl").takeIf { it.startsWith("https://") }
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
                // Preserve the prepared timeline and any buffered successor on skip.
                val sameQueue = p.playbackState != Player.STATE_IDLE && p.mediaItemCount == items.size &&
                    items.indices.all { i ->
                        val previous=p.getMediaItemAt(i)
                        previous.mediaId==items[i].mediaId && previous.localConfiguration?.uri==items[i].localConfiguration?.uri
                    }
                if(sameQueue) p.seekTo(index,value.toLong())
                else p.setMediaItems(items,index,value.toLong())
                if(call.getBoolean("autoplay",true)==true) p.play() else p.pause()
                p.prepare()
            }
            "play" -> { if(p.playbackState==Player.STATE_IDLE)p.prepare();p.play() }
            "pause" -> p.pause()
            "seek" -> p.seekTo(value.toLong())
            "volume" -> p.volume=value.toFloat().coerceIn(0f,1f)
            "eq" -> {
                val levels=requireNotNull(call.getArray("levels"))
                SessionEqualizer.update(List(7){levels.getInt(it).coerceIn(-12,12)})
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
        state.put("playWhenReady",p.playWhenReady)
        state.put("loading",p.playbackState==Player.STATE_BUFFERING)
        state.put("ready",p.playbackState==Player.STATE_READY)
        state.put("ended",p.playbackState==Player.STATE_ENDED)
        state.put("timerEnd",PlaybackService.timerEnd)
        state.put("timerMode",PlaybackService.timerMode)
        state.put("format",PlaybackOptions.configure(context).optString("format"))
        state.put("equalizer",SessionEqualizer.status)
        state.put("error",p.playerError!=null)
        state.put("errorCode",p.playerError?.errorCode ?: 0)
        call.resolve(state)
    }
    override fun handleOnDestroy() {
        catalog.shutdownNow()
        if(started)MediaController.releaseFuture(controller)
        super.handleOnDestroy()
    }
}

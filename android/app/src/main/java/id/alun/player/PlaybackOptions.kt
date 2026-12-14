package id.alun.player

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.media.audiofx.Virtualizer
import androidx.media3.exoplayer.ExoPlayer
import com.getcapacitor.JSObject

@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
internal object PlaybackOptions {
    private var spatial:Virtualizer? = null
    private var session = 0
    var player:ExoPlayer? = null
    private fun prefs(c:Context) = c.getSharedPreferences("audio",Context.MODE_PRIVATE)
    fun enabled(c:Context,key:String) = prefs(c).getBoolean(key,false)
    fun wifi(c:Context):Boolean {
        val manager=c.getSystemService(ConnectivityManager::class.java)
        return manager.getNetworkCapabilities(manager.activeNetwork)?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)==true
    }
    fun quality(c:Context) = prefs(c).getString(if(wifi(c)) "wifi" else "mobile","best") ?: "best"
    fun downloadQuality(c:Context) = prefs(c).getString("downloadQuality",null) ?: quality(c)
    fun effect(c:Context,id:Int){
        session=id
        runCatching { spatial?.release() }
        spatial=null
        if(id>0 && enabled(c,"spatial"))runCatching{
            spatial=Virtualizer(0,id)
            if(spatial?.strengthSupported==true)spatial?.setStrength(550)
            spatial?.enabled=true
        }
    }
    fun configure(c:Context,data:JSObject?=null):JSObject{
        if(data!=null) {
            val edit=prefs(c).edit()
            if(data.has("balance"))edit.putInt("balance",data.optInt("balance").coerceIn(-100,100))
            for(key in listOf("level","externalOnly"))if(data.has(key))edit.putBoolean(key,data.optBoolean(key))
            if(data.has("warmChart"))edit.putBoolean("warmChart",data.optBoolean("warmChart",true))
            if(data.has("mixSeconds"))edit.putInt("mixSeconds",data.optInt("mixSeconds").coerceIn(0,12))
            if(data.has("autoMix"))edit.putBoolean("autoMix",data.optBoolean("autoMix"))
            val limit=data.optInt("cacheMB",-1)
            if(limit in listOf(0,64,128,256,512,1024))edit.putInt("cacheMB",limit)
            for(key in listOf("skip","wifiOnly","fade","stopClose","spatial","usb","floatOutput","fast","hideBars"))
                edit.putBoolean(key,data.optBoolean(key))
            val download=data.optString("downloadQuality")
            if(download in listOf("best","medium","low")) edit.putString("downloadQuality",download)
            else if(data.has("downloadQuality"))edit.remove("downloadQuality")
            for(key in listOf("wifi","mobile")){
                val quality=data.optString(key)
                if(quality in listOf("best","medium","low"))edit.putString(key,quality)
            }
            edit.apply()
        }
        val p=player
        val result=JSObject()
        if(p!=null && data!=null)applyOutput(c,p)
        result.put("spatial",spatial?.enabled==true)
        val f=p?.audioFormat
        if(f!=null)result.put("format",listOfNotNull(f.sampleMimeType,
            f.bitrate.takeIf{it>0}?.let{"${it/1000} kbps"},
            f.sampleRate.takeIf{it>0}?.let{"$it Hz"},
            f.channelCount.takeIf{it>0}?.let{"$it ch"}).joinToString(" · "))
        return result
    }
    fun applyOutput(c:Context,p:ExoPlayer){
        p.skipSilenceEnabled=enabled(c,"skip")
        effect(c,session)
        val usb=c.getSystemService(AudioManager::class.java).getDevices(AudioManager.GET_DEVICES_OUTPUTS)
            .firstOrNull{it.type in setOf(AudioDeviceInfo.TYPE_USB_DEVICE,AudioDeviceInfo.TYPE_USB_HEADSET,AudioDeviceInfo.TYPE_USB_ACCESSORY)}
        p.setPreferredAudioDevice(if(enabled(c,"usb"))usb else null)
    }
}

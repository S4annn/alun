package id.alun.player

import android.content.Context
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.mediarouter.app.MediaRouteButton
import com.getcapacitor.JSObject
import com.getcapacitor.PluginCall
import com.google.android.gms.cast.CastMediaControlIntent
import com.google.android.gms.cast.MediaInfo
import com.google.android.gms.cast.MediaLoadRequestData
import com.google.android.gms.cast.MediaMetadata
import com.google.android.gms.cast.framework.*
import java.util.concurrent.Executors

class CastOptionsProvider:OptionsProvider {
    override fun getCastOptions(context:Context):CastOptions = CastOptions.Builder()
        .setReceiverApplicationId(CastMediaControlIntent.DEFAULT_MEDIA_RECEIVER_APPLICATION_ID)
        .build()
    override fun getAdditionalSessionProviders(context:Context):List<SessionProvider>?=null
}

object CastSender {
    private val executor=Executors.newSingleThreadExecutor()
    fun show(activity:AppCompatActivity,call:PluginCall,file:String){
        try {
            CastContext.getSharedInstance(activity,executor)
                .addOnFailureListener { call.reject("Cast unavailable") }
                .addOnSuccessListener { context ->
                    if(activity.isFinishing||activity.isDestroyed){call.resolve();return@addOnSuccessListener}
                    try { prompt(activity,context,call,file) }
                    catch(_:Exception){call.reject("Cast unavailable")}
                }
        }catch(_:Exception){call.reject("Cast unavailable")}
    }
    private fun prompt(activity:AppCompatActivity,context:CastContext,call:PluginCall,file:String){
        val id=call.getBoolean("indonesian",false)==true
        val route=MediaRouteButton(activity)
        CastButtonFactory.setUpMediaRouteButton(activity,route)
        val text=TextView(activity).apply{
            text=if(id)"Pilih perangkat Cast lalu tekan Putar." else "Choose a Cast device, then tap Play."
        }
        val row=LinearLayout(activity).apply{
            gravity=android.view.Gravity.CENTER_VERTICAL
            setPadding(32,24,32,24)
            addView(route)
            addView(text)
        }
        val dialog=AlertDialog.Builder(activity).setTitle("Chromecast").setView(row)
            .setNegativeButton(android.R.string.cancel,null)
            .setPositiveButton(if(id)"Putar" else "Play",null)
            .create()
        var loading=false
        dialog.setOnDismissListener { if(!loading)call.resolve() }
        dialog.show()
        val play=dialog.getButton(AlertDialog.BUTTON_POSITIVE)
        play.setOnClickListener {
            val client=context.sessionManager.currentCastSession?.remoteMediaClient
            if(client==null){
                text.text=if(id)"Belum terhubung ke perangkat Cast." else "Connect to a Cast device first."
                return@setOnClickListener
            }
            val meta=MediaMetadata(MediaMetadata.MEDIA_TYPE_MUSIC_TRACK).apply{
                putString(MediaMetadata.KEY_TITLE,call.getString("title").orEmpty())
                putString(MediaMetadata.KEY_ARTIST,"Alun")
            }
            val info=MediaInfo.Builder("https://alun-music.vercel.app/audio/"+file)
                .setContentType("audio/mpeg").setStreamType(MediaInfo.STREAM_TYPE_BUFFERED)
                .setMetadata(meta).build()
            val req=MediaLoadRequestData.Builder().setMediaInfo(info)
                .setCurrentTime(call.getDouble("position",0.0)?.toLong() ?: 0L).setAutoplay(true).build()
            loading=true
            dialog.dismiss()
            try{
                client.load(req).setResultCallback { result ->
                    if(result.status.isSuccess)call.resolve(JSObject().put("playing",true))
                    else call.reject("Cast unavailable")
                }
            }catch(_:Exception){call.reject("Cast unavailable")}
        }
    }
}

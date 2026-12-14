package id.alun.player

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
class PlaybackWidget : AppWidgetProvider() {
    override fun onUpdate(context:Context,manager:AppWidgetManager,ids:IntArray) = refresh(context)
    override fun onReceive(context:Context,intent:Intent) {
        val player=PlaybackService.active
        when(intent.action){
            "id.alun.player.TOGGLE" -> if(player!=null){
                if(player.playWhenReady)player.pause() else player.play()
            }
            "id.alun.player.NEXT" -> if(player?.hasNextMediaItem()==true)player.seekToNextMediaItem()
            else -> super.onReceive(context,intent)
        }
    }
    companion object {
        fun refresh(context:Context){
            val manager=AppWidgetManager.getInstance(context) ?: return
            val ids=manager.getAppWidgetIds(ComponentName(context,PlaybackWidget::class.java))
            if(ids.isEmpty())return
            val player=PlaybackService.active
            val item=player?.currentMediaItem
            val flags=PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            val open=PendingIntent.getActivity(context,0,Intent(context,MainActivity::class.java),flags)
            fun control(action:String)=if(item==null)open else PendingIntent.getBroadcast(context,0,
                Intent(context,PlaybackWidget::class.java).setAction("id.alun.player."+action),flags)
            val playing=player?.playWhenReady==true
            val views=RemoteViews(context.packageName,R.layout.playback_widget)
            views.setTextViewText(R.id.widget_title,item?.mediaMetadata?.title ?: context.getString(R.string.widget_name))
            views.setTextViewText(R.id.widget_artist,item?.mediaMetadata?.artist ?: "♫")
            views.setImageViewResource(R.id.widget_play,if(playing)android.R.drawable.ic_media_pause else android.R.drawable.ic_media_play)
            views.setInt(R.id.widget_play,"setColorFilter",0xFFFFABC0.toInt())
            views.setInt(R.id.widget_next,"setColorFilter",android.graphics.Color.WHITE)
            views.setContentDescription(R.id.widget_play,context.getString(if(playing)R.string.widget_pause else R.string.widget_play))
            views.setOnClickPendingIntent(R.id.widget_info,open)
            views.setOnClickPendingIntent(R.id.widget_play,control("TOGGLE"))
            views.setOnClickPendingIntent(R.id.widget_next,control("NEXT"))
            views.setViewVisibility(R.id.widget_next,if(player?.hasNextMediaItem()==true)android.view.View.VISIBLE else android.view.View.GONE)
            manager.updateAppWidget(ids,views)
        }
    }
}

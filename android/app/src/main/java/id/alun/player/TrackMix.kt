package id.alun.player

import android.content.SharedPreferences
import android.os.Handler
import androidx.media3.common.*
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import kotlin.math.*

object MixCurve {
    fun window(seconds:Int, auto:Boolean, duration:Long, next:Long):Long {
        if(duration<=0)return 0
        val shortest=min(duration,next.takeIf { it>0 } ?: duration)
        val requested=if(auto)(shortest/35000.0).roundToInt().coerceIn(2,8) else seconds.coerceIn(0,12)
        return min(requested*1000L,shortest/2)
    }
    fun gain(fraction:Double)=sin(fraction.coerceIn(0.0,1.0)*PI/2).toFloat()
}

// Keep the existing timeline and controller. Only a playing successor can take over.
@androidx.annotation.OptIn(UnstableApi::class)
class TrackMix(
    private var current:ExoPlayer,
    private val handler:Handler,
    private val prefs:SharedPreferences,
    private val blocked:()->Boolean,
    private val create:()->ExoPlayer,
    private val promote:(ExoPlayer)->Unit
):Runnable,Player.Listener {
    private var incoming:ExoPlayer?=null
    private var span=0L
    private var failed=false
    private var level=1f
    private var closed=false
    fun start(){ current.addListener(this);schedule(0) }
    fun close(){ closed=true;handler.removeCallbacks(this);current.removeListener(this);cancel() }
    private fun schedule(ms:Long){
        handler.removeCallbacks(this)
        if(!closed && current.isPlaying)handler.postDelayed(this,ms)
    }
    private fun cancel(){
        val deck=incoming ?: return
        incoming=null
        deck.release()
        if(span>0)current.volume=level
        span=0
    }
    override fun onIsPlayingChanged(isPlaying:Boolean){
        if(!isPlaying)cancel()
        schedule(0)
    }
    override fun onPositionDiscontinuity(oldPosition:Player.PositionInfo,newPosition:Player.PositionInfo,reason:Int){
        cancel()
        failed=false
        schedule(0)
    }
    override fun onTimelineChanged(timeline:Timeline,reason:Int){
        if(reason==Player.TIMELINE_CHANGE_REASON_PLAYLIST_CHANGED){cancel();failed=false}
    }
    override fun run(){
        if(closed)return
        try{step()}catch(_:Exception){cancel();failed=true;schedule(1000)}
    }
    private fun step(){
        val p=current
        val index=p.nextMediaItemIndex
        val auto=prefs.getBoolean("autoMix",false)
        val seconds=prefs.getInt("mixSeconds",0)
        val left=p.duration-p.currentPosition
        if(!p.isPlaying||failed||blocked()||p.repeatMode==Player.REPEAT_MODE_ONE||
            index==C.INDEX_UNSET||index==p.currentMediaItemIndex||left<=0||(!auto&&seconds==0)){
            cancel();schedule(500);return
        }
        val duration=MixCurve.window(seconds,auto,p.duration,incoming?.duration ?: 0L)
        if(left>duration+6000||duration<500){cancel();schedule(400);return}
        val next=incoming ?: create().also { deck ->
            incoming=deck
            deck.volume=0f
            deck.repeatMode=p.repeatMode
            deck.skipSilenceEnabled=p.skipSilenceEnabled
            deck.setMediaItems(List(p.mediaItemCount){p.getMediaItemAt(it)},index,0L)
            deck.prepare()
        }
        if(next.playerError!=null||next.currentMediaItemIndex!=index||
            next.currentMediaItem?.mediaId!=p.getMediaItemAt(index).mediaId){
            failed=true;cancel();schedule(500);return
        }
        next.playbackParameters=p.playbackParameters
        next.repeatMode=p.repeatMode
        if(span==0L){
            if(left>duration||next.playbackState!=Player.STATE_READY||left<400){schedule(60);return}
            level=p.volume
            span=left
            next.play()
        }
        if(!next.isPlaying){
            if(left<300||next.playbackState!=Player.STATE_READY){failed=true;cancel()}
            schedule(25);return
        }
        val fraction=1.0-left.toDouble()/span
        p.volume=level*MixCurve.gain(1-fraction)
        next.volume=level*MixCurve.gain(fraction)
        if(left<=120){
            next.volume=level
            promote(next)
            incoming=null
            span=0
            p.removeListener(this)
            current=next
            next.addListener(this)
            p.release()
            schedule(350)
        }else schedule(25)
    }
}

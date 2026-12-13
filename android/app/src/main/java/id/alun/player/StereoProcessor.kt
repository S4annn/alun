package id.alun.player

import android.content.Context
import android.media.AudioDeviceInfo
import android.media.AudioManager
import androidx.media3.common.C
import androidx.media3.common.audio.AudioProcessor.AudioFormat
import androidx.media3.common.audio.BaseAudioProcessor
import java.nio.ByteBuffer
import kotlin.math.sqrt

/** Conservative RMS leveling. Never amplify quiet passages or touch system volume. */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
internal class StereoProcessor(context: Context):BaseAudioProcessor(){
    private val prefs=context.getSharedPreferences("audio",Context.MODE_PRIVATE)
    private val manager=context.getSystemService(AudioManager::class.java)
    private var gain=1.0
    private var checkAfter=0L
    private var external=false
    override fun onFlush(){gain=1.0}
    override fun onConfigure(inputAudioFormat:AudioFormat):AudioFormat =
        if(inputAudioFormat.encoding==C.ENCODING_PCM_16BIT && inputAudioFormat.channelCount==2)
            inputAudioFormat else AudioFormat.NOT_SET

    override fun queueInput(inputBuffer:ByteBuffer){
        // Media3 can pass its shared EMPTY_BUFFER while draining the pipeline.
        // Allocating a zero-size output may return that same buffer, which cannot copy itself.
        if(!inputBuffer.hasRemaining())return
        val count=inputBuffer.remaining()
        val out=replaceOutputBuffer(count)
        val pan=prefs.getInt("balance",0)/100.0
        var level=prefs.getBoolean("level",false)
        if(level && prefs.getBoolean("externalOnly",false)){
            val now=android.os.SystemClock.elapsedRealtime()
            if(now>=checkAfter){
                checkAfter=now+1500
                external=manager.getDevices(AudioManager.GET_DEVICES_OUTPUTS).any {
                    it.type in listOf(AudioDeviceInfo.TYPE_WIRED_HEADSET,AudioDeviceInfo.TYPE_WIRED_HEADPHONES,
                        AudioDeviceInfo.TYPE_USB_DEVICE,AudioDeviceInfo.TYPE_USB_HEADSET,AudioDeviceInfo.TYPE_BLUETOOTH_A2DP)
                }
            }
            level=external
        }
        if(!level)gain=1.0
        if(count<4 || (!level && pan==0.0)){
            out.put(inputBuffer).flip()
            return
        }
        val left=1.0-pan.coerceAtLeast(0.0)
        val right=1.0+pan.coerceAtMost(0.0)
        var target=1.0
        if(level){
            var energy=0.0
            for(i in inputBuffer.position() until inputBuffer.limit()-1 step 2){
                val sample=inputBuffer.getShort(i).toDouble()
                energy+=sample*sample
            }
            target=(5200.0/sqrt(energy/(count/2)+1)).coerceIn(0.25,1.0)
        }
        val rate=1.0/(inputAudioFormat.sampleRate*(if(target<gain)0.08 else 1.5))
        while(inputBuffer.remaining()>=4){
            gain+=(target-gain)*rate
            out.putShort((inputBuffer.short*left*gain).toInt().toShort())
            out.putShort((inputBuffer.short*right*gain).toInt().toShort())
        }
        out.put(inputBuffer).flip()
    }
}

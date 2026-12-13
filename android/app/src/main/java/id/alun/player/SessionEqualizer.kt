package id.alun.player

import android.media.audiofx.Equalizer
import kotlin.math.ln

/** Android devices expose different bands. Interpolate Alun's seven gains in log frequency. */
object SessionEqualizer {
    private val hz = listOf(60,170,600,1800,5000,12000,16000)
    private var gains = List(7){0}
    private var effect: Equalizer? = null
    private var session = 0
    val status: String get() = when {
        session==0 -> "waiting"
        effect==null -> "unsupported"
        else -> "ready"
    }

    fun attach(id:Int) {
        if(id==session)return
        runCatching { effect?.release() }
        session=id
        effect=if(id>0)runCatching { Equalizer(0,id) }.getOrNull() else null
        update(gains)
    }

    fun update(values:List<Int>){
        if(values.size!=hz.size)return
        gains=values
        val eq=effect?:return
        try {
            val range=eq.bandLevelRange
            for(i in 0 until eq.numberOfBands.toInt()){
                val band=i.toShort()
                val center=(eq.getCenterFreq(band)/1000).coerceIn(hz.first(),hz.last())
                val upper=hz.indexOfFirst{it>=center}.coerceAtLeast(1)
                val lower=upper-1
                val fraction=ln(center.toDouble()/hz[lower])/ln(hz[upper].toDouble()/hz[lower])
                val level=(100*(gains[lower]+fraction*(gains[upper]-gains[lower]))).toInt()
                eq.setBandLevel(band,level.coerceIn(range[0].toInt(),range[1].toInt()).toShort())
            }
            eq.enabled=gains.any{it!=0}
        } catch (e:RuntimeException){
            runCatching { eq.release() }
            effect=null
        }
    }
}

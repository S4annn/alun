package id.alun.player
import org.junit.Assert.*
import org.junit.Test

class MixCurveTest {
    @Test fun durationBounds(){
        assertEquals(0L,MixCurve.window(0,false,180000,180000))
        assertEquals(6000L,MixCurve.window(6,false,180000,180000))
        assertEquals(1500L,MixCurve.window(12,false,180000,3000))
        assertEquals(2000L,MixCurve.window(0,true,30000,180000))
        assertEquals(8000L,MixCurve.window(0,true,400000,400000))
    }
    @Test fun constantPower(){
        for(i in 0..100){
            val a=MixCurve.gain(i/100.0)
            val b=MixCurve.gain(1-i/100.0)
            assertEquals(1f,a*a+b*b,0.00001f)
        }
    }
}

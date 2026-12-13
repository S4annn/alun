package id.alun.player
import org.junit.Test
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import okhttp3.OkHttpClient
import okhttp3.Request

class SourceTest {
    @Test fun rejectInvalidId(){
        assertThrows(IllegalArgumentException::class.java){AudioSource.resolve("invalid")}
    }
    @Test fun publicAudio(){
        assumeTrue(System.getenv("ALUN_LIVE_TEST")=="1")
        val url=AudioSource.resolve("BBpIV9A1PXc")
        val req=Request.Builder().url(url).header("Range","bytes=0-1023").build()
        OkHttpClient().newCall(req).execute().use {
            assertTrue("Media HTTP "+it.code,it.isSuccessful)
            assertTrue(it.header("Content-Type").orEmpty().startsWith("audio/"))
            assertTrue(it.body!!.byteStream().read()>=0)
        }
    }
}

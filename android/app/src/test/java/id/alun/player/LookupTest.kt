package id.alun.player

import org.junit.Assert.*
import org.junit.Test
import java.io.IOException
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

class LookupTest {
    @Test fun prefetchAndPlayShareWork(){
        val started=CountDownLatch(1)
        val finish=CountDownLatch(1)
        var requests=0
        val lookup=StreamLookup { requests++;started.countDown();finish.await(2,TimeUnit.SECONDS);it }
        lookup.warm("a")
        assertTrue(started.await(2,TimeUnit.SECONDS))
        finish.countDown()
        assertEquals("a",lookup.resolve("a"))
        assertEquals(1,requests)
    }
    @Test fun evictionAndRefresh(){
        var time=0L
        var requests=0
        val lookup=StreamLookup({time}){ (++requests).toString() }
        assertEquals("1",lookup.resolve("a"))
        lookup.resolve("b")
        assertEquals("1",lookup.resolve("a"))
        time=300_001
        assertEquals("3",lookup.resolve("a"))
        lookup.invalidate("a")
        assertEquals("4",lookup.resolve("a"))
    }
    @Test fun failuresAreNotCached(){
        var requests=0
        val lookup=StreamLookup { if(++requests==1)throw IOException();it }
        assertThrows(IOException::class.java){lookup.resolve("a")}
        assertEquals("a",lookup.resolve("a"))
    }
}

package id.alun.player

import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.ExecutionException
import java.util.concurrent.FutureTask
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit

/** Keep only short-lived URLs in memory. A tap can run a pending lookup immediately. */
internal class StreamLookup(
    private val now: () -> Long = { System.nanoTime() / 1_000_000 },
    private val fetch: (String) -> String
) {
    private class Entry(val task: FutureTask<String>, val created: Long)
    private val entries = LinkedHashMap<String,Entry>(16,0.75f,true)
    private val worker = ThreadPoolExecutor(0,1,15,TimeUnit.SECONDS,
        ArrayBlockingQueue(1),ThreadPoolExecutor.DiscardOldestPolicy())

    @Synchronized
    fun invalidate(id:String) { entries.remove(id) }

    @Synchronized
    private fun lookup(id:String):Entry {
        val time=now()
        entries[id]?.let { if(time-it.created < 300_000L)return it }
        if(entries.size>=12)entries.remove(entries.keys.first())
        return Entry(FutureTask { fetch(id) },time).also { entries[id]=it }
    }

    fun warm(id:String) {
        if(lookup(id).task.isDone)return
        worker.execute { runCatching { resolve(id) } }
    }

    fun resolve(id:String):String {
        val entry=lookup(id)
        entry.task.run()
        try {
            return entry.task.get()
        } catch (e:ExecutionException) {
            synchronized(this){if(entries[id]===entry)entries.remove(id)}
            throw e.cause ?: e
        }
    }
}

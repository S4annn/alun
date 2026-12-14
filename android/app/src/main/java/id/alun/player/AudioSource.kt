package id.alun.player

import java.io.IOException
import org.schabi.newpipe.extractor.stream.StreamInfoItem
import org.schabi.newpipe.extractor.services.youtube.linkHandler.YoutubeSearchQueryHandlerFactory
import java.util.concurrent.TimeUnit
import okhttp3.OkHttpClient
import okhttp3.RequestBody.Companion.toRequestBody
import org.schabi.newpipe.extractor.NewPipe
import org.schabi.newpipe.extractor.ServiceList
import org.schabi.newpipe.extractor.downloader.Downloader
import org.schabi.newpipe.extractor.downloader.Request
import org.schabi.newpipe.extractor.downloader.Response
import org.schabi.newpipe.extractor.stream.AudioTrackType
import org.schabi.newpipe.extractor.stream.DeliveryMethod

// Anonymous public tracks only. Do not forward a browser session or store media URLs on disk.
object AudioSource : Downloader() {
    private val http = OkHttpClient.Builder().callTimeout(18,TimeUnit.SECONDS).build()
    private val valid = Regex("[a-zA-Z0-9_-]{11}")
    init { NewPipe.init(this) }

    override fun execute(request: Request): Response {
        val builder = okhttp3.Request.Builder().url(request.url())
        request.headers().forEach { (key, values) ->
            values.forEach { value -> builder.addHeader(key,value) }
        }
        val body = request.dataToSend()?.toRequestBody()
        builder.method(request.httpMethod(),body)
        http.newCall(builder.build()).execute().use {
            return Response(it.code,it.message,it.headers.toMultimap(),it.body?.string().orEmpty(),it.request.url.toString())
        }
    }

    private val lookups=listOf("best","medium","low").associateWith { q -> StreamLookup { extract(it,q) } }
    private fun lookup(quality:String) = lookups[quality] ?: lookups.getValue("best")
    var network:()->String = {"best"}
    fun warm(id:String) { if(valid.matches(id))lookup(network()).warm(id) }
    fun invalidate(id:String,quality:String=network()) = lookup(quality).invalidate(id)
    fun resolve(id:String,quality:String=network()):String = lookup(quality).resolve(id)

    // Ask the music catalog for recordings, not generic videos with the same title.
    fun recordings(query:String):List<StreamInfoItem> {
        val search=ServiceList.YouTube.getSearchExtractor(
            query,listOf(YoutubeSearchQueryHandlerFactory.MUSIC_SONGS),""
        )
        search.fetchPage()
        return search.initialPage.items.filterIsInstance<StreamInfoItem>()
            .filter { it.duration in 45L..900L }.take(15)
    }

    private fun extract(id: String,quality:String): String {
        require(valid.matches(id))
        val extractor = ServiceList.YouTube.getStreamExtractor("https://www.youtube.com/watch?v=$id")
        extractor.fetchPage()
        return extractor.audioStreams.filter {
            it.isUrl && it.content.startsWith("https://") && it.deliveryMethod == DeliveryMethod.PROGRESSIVE_HTTP
        }.maxWithOrNull(compareBy({ it.audioTrackType == AudioTrackType.ORIGINAL }, { when(quality) {
            "low" -> if(it.averageBitrate>0) -it.averageBitrate else Int.MIN_VALUE
            "medium" -> -kotlin.math.abs(it.averageBitrate-128)
            else -> it.averageBitrate
        } }))
            ?.content ?: throw IOException("Audio unavailable")
    }
}

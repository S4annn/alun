package id.alun.player

import android.content.Context
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PluginCall
import java.io.File
import java.security.MessageDigest
import java.util.concurrent.Executors
import okhttp3.OkHttpClient
import okhttp3.Request

// Recordings are kept in app-private storage, separate from the evictable player cache.
internal object OfflineMusic {
    private data class Song(val file:String, val size:Long, val digest:String)
    private val songs = mapOf(
        "AlunMix0001" to Song("detak-8bit.mp3", 1130204L, "78ff37c9e66a6eaf76c21d19dc56fa16c910232084485be1fb82a7667a4f327e"),
        "AlunMix0002" to Song("embun-pagi.mp3", 1825270L, "1475b8c82251425f32c30112e71ac1b29cd76b5a877e0df381df69d47871ccf8"),
        "AlunMix0003" to Song("hujan-desember.mp3", 1739589L, "3efca9f3126d8cd1910005e62bffb87feaca10d64a27ef51e1585357b189ef31"),
        "AlunMix0004" to Song("kopi-kedua.mp3", 1495918L, "5def769837d3541a7351c6ade6e3fe1e9c33db58a25f068ede8e0b880b8ddcf7"),
        "AlunMix0005" to Song("lampu-kota.mp3", 1261861L, "c813fab010e18ba4b5ae8ed5fb8e0360846518ccb8208100caf0ab4c613a5b0e"),
        "AlunMix0006" to Song("lantai-dansa.mp3", 1291954L, "686c50a4259f35e9af0db187290e8b5ebfb568e48ed984635c2c4a0b0fa6f009"),
        "AlunMix0007" to Song("pelog-senja.mp3", 1495918L, "43f05a51eeecd2b3a11a2b26bca6112e824d49bbc0f33e997871f454d8ffafd3"),
        "AlunMix0008" to Song("pulang.mp3", 1224663L, "0cf25023fb3c9ded71aa5ca6430432f74298fd879b5cfdf31681c9ecc7dccc98"),
        "AlunMix0009" to Song("senja-malioboro.mp3", 1608350L, "382241114324a81a39c60a5e811695a36c482e9d097b881a0612631dbab35c80"),
        "AlunMix0010" to Song("tol-tengah-malam.mp3", 1289865L, "f8c331bf1ee01a402b27d5e73d4aed802ea2afde7f048c7a271ab659ad0fad06")
    )
    fun originalName(id:String)=songs[id]?.file
    private val worker = Executors.newFixedThreadPool(2)
    private val active=java.util.concurrent.ConcurrentHashMap.newKeySet<String>()
    private val http = OkHttpClient()

    // Bind file transfers to the current Wi-Fi network so they cannot silently migrate to mobile.
    private fun transferClient(context:Context):OkHttpClient {
        if(!PlaybackOptions.enabled(context,"wifiOnly"))return http
        val manager=context.getSystemService(android.net.ConnectivityManager::class.java)
        val network=manager.activeNetwork ?: error("Wi-Fi required")
        check(manager.getNetworkCapabilities(network)?.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI)==true)
        return http.newBuilder().connectionPool(okhttp3.ConnectionPool(0,1,java.util.concurrent.TimeUnit.SECONDS))
            .socketFactory(network.socketFactory).dns(object:okhttp3.Dns {
                override fun lookup(hostname:String)=network.getAllByName(hostname).toList()
            }).build()
    }

    private fun file(context:Context,song:Song) = File(context.noBackupFilesDir,song.file)

    private val valid = Regex("[A-Za-z0-9_-]{11}")
    private fun catalogFile(c:Context,id:String)=File(c.noBackupFilesDir,"track-$id.audio")
    private fun library(c:Context)=c.getSharedPreferences("offline-v1",Context.MODE_PRIVATE)
    // Read only a continuous prefix of this exact URL. Eviction or cache shutdown
    // falls back to the normal transfer. No network writes go into the stream cache.
    @androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
    private fun cachedPrefix(id:String,url:String,temp:File):Long {
        val disk=PlaybackService.cache ?: return -1
        val key=PlaybackService.streamKey(id,url)
        val size=androidx.media3.datasource.cache.ContentMetadata.getContentLength(disk.getContentMetadata(key))
        if(size !in 1024L..150_000_000L || android.os.StatFs(temp.parent).availableBytes<=size+5_000_000)return -1
        val count=disk.getCachedLength(key,0,size)
        if(count<=0)return -1
        val reader=androidx.media3.datasource.cache.CacheDataSource.Factory().setCache(disk).createDataSource()
        try {
            reader.open(androidx.media3.datasource.DataSpec.Builder().setUri(url).setKey(key).setLength(count).build())
            temp.outputStream().buffered().use { output ->
                val buffer=ByteArray(65536)
                var remaining=count
                while(remaining>0){
                    val n=reader.read(buffer,0,minOf(remaining,buffer.size.toLong()).toInt())
                    check(n>0)
                    output.write(buffer,0,n)
                    remaining-=n
                }
            }
        } finally { reader.close() }
        return size
    }

    private fun saveTrack(c:Context,id:String,call:PluginCall,progress:(String,Int)->Unit){
        val target=catalogFile(c,id)
        val quality=PlaybackOptions.downloadQuality(c)
        val temp=File(target.path+".part")
        val metadata=org.json.JSONObject()
            .put("title",call.getString("title").orEmpty().take(220))
            .put("artist",call.getString("artist").orEmpty().take(180))
            .put("duration",call.getDouble("duration") ?: 0.0)
        try {
            for(attempt in 0..1){
                val url=AudioSource.resolve(id,quality)
                val sizeHint=try { if(attempt==0)cachedPrefix(id,url,temp) else -1L } catch(_:Exception){ -1L }
                val offset=if(sizeHint>0)temp.length() else 0L
                if(offset==sizeHint){
                    metadata.put("size",sizeHint)
                    progress(id,99)
                    break
                }
                val request=Request.Builder().url(url).apply {
                    if(offset>0)header("Range","bytes=$offset-")
                }.build()
                val done=transferClient(c).newCall(request).execute().use { response ->
                    if((response.code==403 || (offset>0 && response.code==416)) && attempt==0){
                        AudioSource.invalidate(id,quality)
                        return@use false
                    }
                    val append=offset>0 && response.code==206 &&
                        response.header("Content-Range")=="bytes $offset-${sizeHint-1}/$sizeHint"
                    check((response.code==200 || append) && response.request.url.isHttps)
                    val body=requireNotNull(response.body)
                    check(body.contentType()?.type=="audio" || body.contentType()?.subtype=="octet-stream")
                    val start=if(append)offset else 0L
                    val size=start+body.contentLength()
                    check(!append || size==sizeHint)
                    check(size in 1024L..150_000_000L && android.os.StatFs(c.noBackupFilesDir.path).availableBytes > size-start+5_000_000)
                    java.io.FileOutputStream(temp,append).buffered(65536).use { out ->
                        body.byteStream().use { input ->
                            val buffer=ByteArray(32768)
                            var received=start
                            var last=-1
                            while(true){
                                val count=input.read(buffer)
                                if(count<0) break
                                received+=count
                                check(received<=size)
                                out.write(buffer,0,count)
                                val percent=(received*100/size).toInt().coerceAtMost(99)
                                if(last!=percent){
                                    last=percent
                                    progress(id,percent)
                                }
                            }
                        }
                    }
                    check(temp.length()==size)
                    metadata.put("size",size)
                    true
                }
                if(done)break
            }
            val extractor=android.media.MediaExtractor()
            try {
                extractor.setDataSource(temp.path)
                check((0 until extractor.trackCount).any {
                    extractor.getTrackFormat(it).getString(android.media.MediaFormat.KEY_MIME)?.startsWith("audio/")==true
                })
            } finally { extractor.release() }
            check(temp.renameTo(target))
            if(!library(c).edit().putString(id,metadata.toString()).commit()){
                target.delete()
                error("Metadata unavailable")
            }
        } finally {temp.delete()}
    }

    fun personal(id:String)=id.matches(Regex("file-[a-f0-9]{32}"))

    // Copy only the audio documents explicitly picked through Android Files.
    fun importDocument(c:Context,uri:android.net.Uri):Boolean {
        require(uri.scheme=="content")
        val temp=File.createTempFile("music-", ".part",c.noBackupFilesDir)
        try{
            val digest=MessageDigest.getInstance("SHA-256")
            requireNotNull(c.contentResolver.openInputStream(uri)).use { input ->
                temp.outputStream().use { output ->
                    val buffer=ByteArray(65536)
                    var size=0L
                    while(true){
                        val n=input.read(buffer)
                        if(n<0)break
                        size+=n
                        require(size<=256L*1024*1024)
                        output.write(buffer,0,n)
                        digest.update(buffer,0,n)
                    }
                }
            }
            val id="file-"+digest.digest().take(16).joinToString(""){"%02x".format(it)}
            val reader=android.media.MediaMetadataRetriever()
            val meta=try{
                reader.setDataSource(temp.absolutePath)
                fun field(key:Int)=reader.extractMetadata(key)?.trim()?.take(160)
                require(field(android.media.MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO)=="yes")
                val duration=requireNotNull(field(android.media.MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull())
                require(duration>0)
                val name=field(android.media.MediaMetadataRetriever.METADATA_KEY_TITLE)
                    ?: c.contentResolver.query(uri,arrayOf(android.provider.OpenableColumns.DISPLAY_NAME),null,null,null)?.use {
                        if(it.moveToFirst())it.getString(0)?.substringBeforeLast('.')?.take(160) else null
                    }
                org.json.JSONObject().put("size",temp.length()).put("duration",duration/1000.0)
                    .put("title",name?:"Audio").put("artist",field(android.media.MediaMetadataRetriever.METADATA_KEY_ARTIST)?:"Local music")
            }finally{reader.release()}
            synchronized(this){
                if(local(c,id)!=null)return false
                val dest=catalogFile(c,id)
                check(temp.renameTo(dest))
                if(!library(c).edit().putString(id,meta.toString()).commit()){
                    dest.delete()
                    error("Metadata unavailable")
                }
            }
            return true
        }finally{temp.delete()}
    }

    fun local(context:Context,id:String):File? {
        if(!valid.matches(id)&&!personal(id))return null
        val song = songs[id] ?: run {
            val meta=library(context).getString(id,null) ?: return null
            return catalogFile(context,id).takeIf {it.isFile && it.length()==org.json.JSONObject(meta).optLong("size")}
        }
        return file(context,song).takeIf { it.isFile && it.length()==song.size }
    }

    fun update(context:Context,call:PluginCall,progress:(String,Int)->Unit) {
        val operation=call.getString("id")
        if(operation!=null && !active.add(operation)){
            call.reject("Download already running")
            return
        }
        worker.execute {
            try {
                val action = call.getString("action")
                if (action != "list") {
                    val id=requireNotNull(call.getString("id"))
                    require(valid.matches(id)||(action=="remove"&&personal(id)))
                    val song=songs[id]
                    val target=if(song==null)catalogFile(context,id) else file(context,song)
                    if (action == "remove") {
                        check(!target.exists() || target.delete())
                        if(song==null)library(context).edit().remove(id).apply()
                    } else {
                        require(action == "save")
                        if(PlaybackOptions.enabled(context,"wifiOnly") && !PlaybackOptions.wifi(context)){
                            call.reject("Wi-Fi required")
                            return@execute
                        }
                        if(song==null)saveTrack(context,id,call,progress) else {
                        val request = Request.Builder().url("https://alun-music.vercel.app/audio/${song.file}").build()
                        val temp = File(target.path + ".part")
                        try {
                            transferClient(context).newCall(request).execute().use { response ->
                                check(response.isSuccessful)
                                val source = requireNotNull(response.body).source()
                                val bytes = source.readByteArray(song.size)
                                check(source.exhausted())
                                val digest = MessageDigest.getInstance("SHA-256").digest(bytes)
                                check(digest.joinToString("") { "%02x".format(it) } == song.digest)
                                temp.writeBytes(bytes)
                            }
                            check(temp.renameTo(target))
                        } finally { temp.delete() }
                        }
                    }
                }
                val ids = JSArray()
                songs.keys.filter { local(context,it)!=null }.forEach { ids.put(it) }
                val tracks=JSArray()
                for((id,raw) in library(context).all)if(local(context,id)!=null){
                    ids.put(id)
                    tracks.put(org.json.JSONObject(raw.toString()).put("vid",id))
                }
                call.resolve(JSObject().put("ids",ids).put("tracks",tracks))
            } catch (error:Exception) {
                call.reject("Offline storage unavailable",error)
            } finally { if(operation!=null)active.remove(operation) }
        }
    }
}

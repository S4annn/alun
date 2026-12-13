package id.alun.player

import android.os.Bundle
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onNewIntent(intent:android.content.Intent){
        super.onNewIntent(intent)
        setIntent(intent)
    }
    override fun onCreate(state: Bundle?) {
        registerPlugin(AlunAudio::class.java)
        super.onCreate(state)
        onBackPressedDispatcher.addCallback(this, object : androidx.activity.OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val web = bridge.webView
                web.evaluateJavascript("window.alunBack?.()") { handled ->
                    if (handled != "true" && !isFinishing && !isDestroyed) {
                        moveTaskToBack(true)
                    }
                }
            }
        })
        volumeControlStream = android.media.AudioManager.STREAM_MUSIC
        val content = findViewById<android.view.View>(android.R.id.content)
        ViewCompat.setOnApplyWindowInsetsListener(content) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(bars.left,bars.top,bars.right,bars.bottom)
            insets
        }
    }
}

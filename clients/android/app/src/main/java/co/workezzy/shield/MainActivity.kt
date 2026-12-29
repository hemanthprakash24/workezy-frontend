package co.workezzy.shield

import android.app.Activity
import android.app.KeyguardManager
import android.app.admin.DevicePolicyManager
import android.content.Intent
import android.os.Bundle
import android.view.WindowManager
import android.widget.*

class MainActivity : Activity() {
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 96, 48, 60)
        }
        fun label(value: String, size: Float = 17f) = TextView(this).apply {
            text = value
            textSize = size
            setPadding(0, 16, 0, 20)
            content.addView(this)
        }
        label("CyberShield", 30f)
        label("Read screen lock and storage encryption locally. This app cannot access your calls or messages in other apps.")
        val button = Button(this).apply { text = "Read settings" }
        content.addView(button)
        val code = label("").apply { setTextIsSelectable(true) }
        button.setOnClickListener {
            val parts = mutableListOf<String>()
            runCatching { getSystemService(KeyguardManager::class.java).isDeviceSecure }
                .getOrNull()?.let { parts.add(if (it) "locked=1" else "locked=0") }
            when (runCatching { getSystemService(DevicePolicyManager::class.java).storageEncryptionStatus }.getOrNull()) {
                DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE,
                DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_PER_USER,
                DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_DEFAULT_KEY -> parts.add("encrypted=1")
                DevicePolicyManager.ENCRYPTION_STATUS_INACTIVE -> parts.add("encrypted=0")
            }
            code.text = parts.joinToString(",").ifBlank { "Settings unavailable" }
        }
        if (intent.action == Intent.ACTION_SEND && intent.type == "text/plain") {
            val shared = runCatching { intent.getStringExtra(Intent.EXTRA_TEXT) }.getOrNull()
            if (shared != null && shared.length in 1..4096) {
                label("Shared text · remove sensitive details before copying")
                content.addView(EditText(this).apply {
                    isSaveEnabled = false
                    importantForAutofill = android.view.View.IMPORTANT_FOR_AUTOFILL_NO
                    setText(shared)
                })
            } else label("Only plain text up to 4,096 characters can be shared.")
        }
        label("Copy your code or reviewed text and paste in Workezzy → Add-ons → CyberShield → Devices. Clipboard contents may sync to your other devices. A paid account is required to run analysis.")
        content.addView(Button(this).apply {
            text = "Clear and close"
            setOnClickListener { finishAndRemoveTask() }
        })
        setContentView(ScrollView(this).apply { addView(content) })
    }
}

package co.workezzy.shield

import android.app.Activity
import android.app.AlertDialog
import android.app.KeyguardManager
import android.app.admin.DevicePolicyManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.net.VpnService
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.text.InputType
import android.view.WindowManager
import android.widget.*
import java.util.Locale
import kotlin.concurrent.thread

class MainActivity : Activity(), TextToSpeech.OnInitListener {
    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var isTamil = false
    private val vpnRequestCode = 9001

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        tts = TextToSpeech(this, this)
        renderUi()
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val res = tts?.setLanguage(Locale("ta", "IN"))
            ttsReady = res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED
        }
    }

    private fun speakTamil(message: String) {
        if (ttsReady) {
            tts?.speak(message, TextToSpeech.QUEUE_FLUSH, null, "cybershield_ta")
        }
    }

    private fun renderUi() {
        val prefs = getSharedPreferences("cybershield_auth", Context.MODE_PRIVATE)
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(44, 72, 44, 60)
        }

        fun label(value: String, size: Float = 15f) = TextView(this).apply {
            text = value
            textSize = size
            setPadding(0, 12, 0, 12)
            content.addView(this)
        }

        label(if (isTamil) "வொர்கெஸ்ஸி சைபர்ஷீல்ட்" else "Workezzy Cyber THaD", 26f)
        content.addView(Button(this).apply {
            text = if (isTamil) "Switch to English" else "தமிழ் மொழிக்கு மாற்றவும்"
            setOnClickListener { isTamil = !isTamil; renderUi() }
        })

        // Customer pairing: never request account passwords in the native client.
        label("Cyber THaD device connection (paid subscription)")
        label("Pairing connects the app to your subscription. It does not confirm continuous protection.")
        val codeInput = EditText(this).apply {
            hint = "One-time pairing code from customer dashboard"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
        }
        content.addView(codeInput)
        val statusLabel = label("Not checked.")
        val pairButton = Button(this).apply { text = "Pair this Android device" }
        val statusButton = Button(this).apply { text = "Check paid device connection" }
        content.addView(pairButton)
        content.addView(statusButton)
        fun busy(value: Boolean) { pairButton.isEnabled = !value; statusButton.isEnabled = !value }
        pairButton.setOnClickListener {
            val code = codeInput.text.toString().trim()
            codeInput.text.clear()
            AlertDialog.Builder(this)
                .setTitle("Connect Cyber THaD")
                .setMessage("Connect this phone to your paid account? Connection status will be sent; personal files will not be uploaded.")
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Connect") { _, _ ->
                    busy(true)
                    thread {
                        val result = runCatching {
                            val (status, result) = CyberShieldApi.pairCustomerDevice(code)
                            if (status !in 200..299) error("Pairing failed.")
                            val id = result.getString("deviceId")
                            val credential = result.getString("deviceCredential")
                            CustomerDeviceCredential.save(this@MainActivity, id, credential)
                            "Device connected. Pairing is not proof of protection."
                        }.getOrElse { "Pairing failed. Check the code, subscription or connection." }
                        runOnUiThread { statusLabel.text = result; busy(false) }
                    }
                }.show()
        }
        statusButton.setOnClickListener {
            busy(true)
            thread {
                val result = runCatching {
                    val data=CustomerDeviceCredential.load(this@MainActivity) ?: error("Not paired")
                    val (status, _) = CyberShieldApi.checkCustomerDevice(data.first, data.second)
                    if(status in 200..299) "Subscription and connection verified." else "Not connected or subscription inactive."
                }.getOrElse { "Unable to verify connection." }
                runOnUiThread { statusLabel.text=result; busy(false) }
            }
        }
        // 2. Device Security Posture
        content.addView(Button(this).apply {
            text = if (isTamil) "சாதனப் பாதுகாப்பைச் சரிபார்க்கவும்" else "Check Device Lock & Encryption"
            setOnClickListener {
                val parts = mutableListOf<String>()
                runCatching { getSystemService(KeyguardManager::class.java).isDeviceSecure }
                    .getOrNull()?.let { parts.add(if (it) "locked=1" else "locked=0") }
                when (runCatching { getSystemService(DevicePolicyManager::class.java).storageEncryptionStatus }.getOrNull()) {
                    DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE,
                    DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_PER_USER,
                    DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_DEFAULT_KEY -> parts.add("encrypted=1")
                    DevicePolicyManager.ENCRYPTION_STATUS_INACTIVE -> parts.add("encrypted=0")
                }
                statusLabel.text = parts.joinToString(",").ifBlank { "Settings unavailable" }
            }
        })

        label("VPN and call blocking are not enabled in this preview.")

        // 4. WhatsApp Share-to-CyberShield + Message / QR Analysis + Tamil Voice Warning
        label(if (isTamil) "செய்தி / QR / வாட்ஸ்அப் ஆய்வு" else "Suspicious Message, WhatsApp Share & QR Analyzer", 17f)
        val msgBox = EditText(this).apply {
            hint = if (isTamil) "சந்தேக செய்தி அல்லது upi://pay QR உள்ளிடவும்" else "Paste SMS, WhatsApp text, or upi://pay QR"
            if (intent.action == Intent.ACTION_SEND && intent.type == "text/plain") {
                val shared = runCatching { intent.getStringExtra(Intent.EXTRA_TEXT) }.getOrNull()
                if (!shared.isNullOrBlank()) setText(shared.take(4096))
            }
        }
        content.addView(msgBox)
        val analysisResult = label("")
        content.addView(Button(this).apply {
            text = if (isTamil) "ஆய்வு செய்து தமிழ் எச்சரிக்கை ஒலிக்கவும்" else "Analyze Threat & Speak Tamil Warning"
            setOnClickListener {
                val text = msgBox.text.toString()
                val res = RuleStore.analyzeMessageLocally(text)
                val findings = res.optJSONArray("findings")
                val score = res.optInt("riskScore", 0)
                val msg = if (findings != null && findings.length() > 0) {
                    val advice = res.optString("tamilAdvice")
                    speakTamil(advice)
                    "Risk $score/100: ${findings.join(", ")}\n$advice"
                } else {
                    "Risk 0/100: No local scam pattern matched. Verify sender independently."
                }
                analysisResult.text = msg
            }
        })

        // 5. Emergency SOS 1930
        content.addView(Button(this).apply {
            text = if (isTamil) "அவசர உதவி SOS — 1930" else "Emergency Cyber SOS — Call 1930"
            setOnClickListener {
                startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:1930")))
            }
        })

        setContentView(ScrollView(this).apply { addView(content) })
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == vpnRequestCode && resultCode == RESULT_OK) {
            startForegroundService(Intent(this, CyberShieldVpnService::class.java))
        }
    }

    override fun onDestroy() {
        tts?.shutdown()
        super.onDestroy()
    }
}

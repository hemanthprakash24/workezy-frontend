package co.workezzy.shield

import android.app.Activity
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

        label(if (isTamil) "வொர்கெஸ்ஸி சைபர்ஷீல்ட்" else "Workezzy CyberShield", 26f)
        content.addView(Button(this).apply {
            text = if (isTamil) "Switch to English" else "தமிழ் மொழிக்கு மாற்றவும்"
            setOnClickListener { isTamil = !isTamil; renderUi() }
        })

        // 1. Secure Login & Paid Subscription Entitlement Gate
        label(if (isTamil) "கட்டணச் சந்தா உள்நுழைவு (Paid Only)" else "Subscriber Sign-In (100% Paid · No Free Plans)", 17f)
        val apiInput = EditText(this).apply {
            hint = "https://api.workezzy.co.in"
            setText(prefs.getString("apiBase", "https://api.workezzy.co.in"))
        }
        val emailInput = EditText(this).apply {
            hint = if (isTamil) "மின்னஞ்சல்" else "Work Email"
            setText(prefs.getString("email", ""))
        }
        val passInput = EditText(this).apply {
            hint = if (isTamil) "கடவுச்சொல்" else "Password"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
        }
        content.addView(apiInput)
        content.addView(emailInput)
        content.addView(passInput)

        val statusLabel = label(
            "Entitlement: ${prefs.getString("entitlement", "Unverified")} | Device: ${prefs.getString("deviceId", "Not enrolled")} | Rules v${RuleStore.getRuleVersion(this)} | Blocked: ${RuleStore.getBlockedCount(this)}"
        )

        content.addView(Button(this).apply {
            text = if (isTamil) "உள்நுழைந்து சந்தாவைச் சரிபார்க்கவும்" else "Sign In & Verify Subscription"
            setOnClickListener {
                val base = apiInput.text.toString()
                val email = emailInput.text.toString()
                val pass = passInput.text.toString()
                thread {
                    val result = runCatching {
                        val (code, loginJson) = CyberShieldApi.login(base, email, pass)
                        if (code !in 200..299) throw IllegalStateException("Login failed ($code)")
                        val token = loginJson.optString("token")
                        val (ovCode, ovJson) = CyberShieldApi.fetchOverview(base, token)
                        if (ovCode !in 200..299 || !ovJson.optBoolean("active", false)) {
                            throw IllegalStateException("Active paid CyberShield subscription required")
                        }
                        val (_, devJson) = CyberShieldApi.enrollDevice(base, token, android.os.Build.MODEL)
                        val devId = devJson.optString("id", prefs.getString("deviceId", "") ?: "")
                        val (rbCode, rbJson) = CyberShieldApi.syncRuleBundle(base, token)
                        if (rbCode in 200..299) {
                            val arr = rbJson.optJSONArray("activeDomains")
                            val list = List(arr?.length() ?: 0) { i -> arr!!.optString(i) }
                            val sha = rbJson.optString("digestSha256", "")
                            RuleStore.saveVerifiedRuleBundle(this@MainActivity, rbJson.optInt("version", 1), list, emptyList(), sha.ifBlank { null })
                        }
                        prefs.edit()
                            .putString("apiBase", base)
                            .putString("email", email)
                            .putString("token", token)
                            .putString("deviceId", devId)
                            .putString("entitlement", "ACTIVE")
                            .apply()
                        "Active · Device $devId · Rules v${RuleStore.getRuleVersion(this@MainActivity)}"
                    }.getOrElse { it.message ?: "Error" }
                    runOnUiThread { statusLabel.text = result }
                }
            }
        })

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

        // 3. VPN DNS Domain-Blocking Firewall
        content.addView(Button(this).apply {
            text = if (isTamil) "VPN டொமைன் தடுப்பைத் தொடங்குக" else "Start VPN Domain Firewall"
            setOnClickListener {
                val prep = VpnService.prepare(this@MainActivity)
                if (prep != null) startActivityForResult(prep, vpnRequestCode)
                else startForegroundService(Intent(this@MainActivity, CyberShieldVpnService::class.java))
            }
        })
        content.addView(Button(this).apply {
            text = if (isTamil) "VPN தடுப்பை நிறுத்துக" else "Stop VPN Firewall"
            setOnClickListener {
                startService(Intent(this@MainActivity, CyberShieldVpnService::class.java).apply { action = "STOP" })
            }
        })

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

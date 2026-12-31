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
    private var showingCompanion = false

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        tts = TextToSpeech(this, this)
        if (intent.action == Intent.ACTION_SEND && intent.type == "text/plain") renderUi()
        else renderLauncher()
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

    private fun openProduct(path: String) {
        val approved = setOf("/cybershield", "/ai-chiefs", "/hiring")
        if (path !in approved) return
        runCatching {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.workezzy.co.in" + path)))
        }.onFailure {
            Toast.makeText(this, "Open workezzy.co.in in your browser.", Toast.LENGTH_LONG).show()
        }
    }

    private fun renderLauncher() {
        showingCompanion = false
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(28, 48, 28, 24)
        }
        content.addView(TextView(this).apply {
            text = "Workezzy"
            textSize = 28f
            setTypeface(null, android.graphics.Typeface.BOLD)
            gravity = android.view.Gravity.CENTER
            setTextColor(android.graphics.Color.rgb(15, 23, 42))
        })
        content.addView(TextView(this).apply {
            text = "Choose your product"
            textSize = 16f
            gravity = android.view.Gravity.CENTER
            setPadding(0, 8, 0, 24)
        })
        fun card(title: String, detail: String, color: Int, action: () -> Unit) {
            val panel = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(22, 18, 22, 18)
                isClickable = true
                isFocusable = true
                contentDescription = "$title. $detail"
                background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(color)
                    cornerRadius = 22f
                }
                setOnClickListener { action() }
            }
            panel.addView(TextView(this).apply {
                text = title
                textSize = 23f
                setTypeface(null, android.graphics.Typeface.BOLD)
                setTextColor(android.graphics.Color.WHITE)
            })
            panel.addView(TextView(this).apply {
                text = detail
                textSize = 15f
                setTextColor(android.graphics.Color.WHITE)
                setPadding(0, 6, 0, 0)
            })
            val params = LinearLayout.LayoutParams(-1, -2)
            params.bottomMargin = 16
            content.addView(panel, params)
        }
        card("Cyber THaD", "Scam checks, digital safety and device connection", android.graphics.Color.rgb(6, 78, 59)) { renderUi() }
        card("AI Boardroom", "AI CEO and AI Chief Sales Officer", android.graphics.Color.rgb(76, 29, 149)) { openProduct("/ai-chiefs") }
        card("Hiring", "Candidate jobs and HireSmart recruiter workspace", android.graphics.Color.rgb(30, 58, 138)) { openProduct("/hiring") }
        setContentView(ScrollView(this).apply { addView(content) })
    }

    @Deprecated("Retain back navigation on supported Android versions")
    override fun onBackPressed() {
        if (showingCompanion) renderLauncher() else super.onBackPressed()
    }

    private fun renderUi() {
        showingCompanion = true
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

        content.addView(Button(this).apply {
            text = "Back to products"
            setOnClickListener { renderLauncher() }
        })
        content.addView(Button(this).apply {
            text = "Review plans / sign in"
            setOnClickListener { openProduct("/cybershield") }
        })

        // Customer pairing: never request account passwords in the native client.
        label(if (isTamil) "Cyber THaD சாதன இணைப்பு (கட்டண சந்தா)" else "Cyber THaD device connection (paid subscription)")
        label(if (isTamil) "இணைப்பு உங்கள் சந்தாவுடன் செயலியை இணைக்கிறது. தொடர்ச்சியான பாதுகாப்பை இது உறுதிப்படுத்தாது." else "Pairing connects the app to your subscription. It does not confirm continuous protection.")
        val codeInput = EditText(this).apply {
            hint = if (isTamil) "டாஷ்போர்டிலிருந்து ஒருமுறை இணைப்புக் குறியீடு" else "One-time pairing code from customer dashboard"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
        }
        content.addView(codeInput)
        val statusLabel = label(if (isTamil) "இதுவரை சரிபார்க்கப்படவில்லை." else "Not checked.")
        val pairButton = Button(this).apply { text = if (isTamil) "இந்த Android சாதனத்தை இணைக்கவும்" else "Pair this Android device" }
        val statusButton = Button(this).apply { text = if (isTamil) "கட்டண சாதன இணைப்பை சரிபார்க்கவும்" else "Check paid device connection" }
        content.addView(pairButton)
        content.addView(statusButton)
        fun busy(value: Boolean) { pairButton.isEnabled = !value; statusButton.isEnabled = !value }
        pairButton.setOnClickListener {
            val code = codeInput.text.toString().trim()
            codeInput.text.clear()
            AlertDialog.Builder(this)
                .setTitle(if (isTamil) "Cyber THaD இணைப்பு" else "Connect Cyber THaD")
                .setMessage(if (isTamil) "இந்த தொலைபேசியை கட்டண கணக்குடன் இணைக்கவா? இணைப்பு நிலை மட்டும் அனுப்பப்படும்; தனிப்பட்ட கோப்புகள் பதிவேற்றப்படாது." else "Connect this phone to your paid account? Connection status will be sent; personal files will not be uploaded.")
                .setNegativeButton(if (isTamil) "ரத்து" else "Cancel", null)
                .setPositiveButton(if (isTamil) "இணைக்கவும்" else "Connect") { _, _ ->
                    busy(true)
                    thread {
                        val result = runCatching {
                            val (status, result) = CyberShieldApi.pairCustomerDevice(code)
                            if (status !in 200..299) error("Pairing failed.")
                            val id = result.getString("deviceId")
                            val credential = result.getString("deviceCredential")
                            CustomerDeviceCredential.save(this@MainActivity, id, credential)
                            if (isTamil) "சாதனம் இணைக்கப்பட்டது. இணைப்பு பாதுகாப்புக்கான சான்றல்ல." else "Device connected. Pairing is not proof of protection."
                        }.getOrElse { if (isTamil) "இணைப்பு தோல்வி. குறியீடு, சந்தா மற்றும் இணைய இணைப்பை சரிபார்க்கவும்." else "Pairing failed. Check the code, subscription or connection." }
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
                    if(status in 200..299) { if (isTamil) "சந்தாவும் இணைப்பும் சரிபார்க்கப்பட்டன." else "Subscription and connection verified." } else { if (isTamil) "சாதனம் இணைக்கப்படவில்லை அல்லது சந்தா செயலில் இல்லை." else "Not connected or subscription inactive." }
                }.getOrElse { if (isTamil) "இணைப்பை சரிபார்க்க முடியவில்லை." else "Unable to verify connection." }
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

        label(if (isTamil) "இந்த முன்னோட்டத்தில் VPN மற்றும் அழைப்பு தடுப்பு செயல்படுத்தப்படவில்லை." else "VPN and call blocking are not enabled in this preview.")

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
                    "Local heuristic score $score/100 (not a guarantee): ${findings.join(", ")}\n$advice"
                } else {
                    if (isTamil) "அறியப்பட்ட மோசடி முறை பொருந்தவில்லை. இது பாதுகாப்பானது என்பதை உறுதிப்படுத்தாது. அனுப்புநரை தனியாக சரிபார்க்கவும்." else "No local scam pattern matched. This does not establish safety. Verify the sender independently."
                }
                analysisResult.text = msg
            }
        })

        // 5. UPI Shield Pre-Payment Check & Safe UPI Redirect
        content.addView(Button(this).apply {
            text = if (isTamil) "UPI Shield — பணம் அனுப்பும் முன் சரிபார்க்கவும்" else "UPI Shield — Check Payee & Open UPI App"
            setOnClickListener {
                val raw = msgBox.text.toString().trim()
                if (!raw.startsWith("upi://pay", ignoreCase = true)) {
                    analysisResult.text = if (isTamil) "upi://pay QR உரையை உள்ளிடவும்." else "Paste or share a upi://pay QR string to verify before opening your UPI app."
                    return@setOnClickListener
                }
                val uri = runCatching { Uri.parse(raw) }.getOrNull()
                val pa = uri?.getQueryParameter("pa").orEmpty()
                val pn = uri?.getQueryParameter("pn").orEmpty()
                val tn = uri?.getQueryParameter("tn").orEmpty()
                val refundTrap = Regex("refund|cashback|receive|prize|kyc|unlock", RegexOption.IGNORE_CASE).containsMatchIn(tn)
                val summary = buildString {
                    append(if (isTamil) "பெறுநர் UPI: $pa" else "Payee UPI: $pa")
                    if (pn.isNotBlank()) append("\nName: $pn")
                    if (refundTrap) append("\nWARNING: Note contains refund/receive wording. Scanning a QR sends money, not receives.")
                    append(if (isTamil) "\nகுறிப்பு: தெரியாத பெறுநர்கள் பாதுகாப்பானவர்கள் என உறுதி செய்யப்படவில்லை." else "\nNote: Unknown payees are NOT guaranteed safe. Verify before entering UPI PIN.")
                }
                if (refundTrap) speakTamil("எச்சரிக்கை! பணம் பெற QR ஸ்கேன் செய்யத் தேவையில்லை.")
                AlertDialog.Builder(this@MainActivity)
                    .setTitle("UPI Shield Review")
                    .setMessage(summary)
                    .setNegativeButton(if (isTamil) "ரத்து" else "Cancel", null)
                    .setPositiveButton(if (isTamil) "UPI செயலியில் தொடரவும்" else "Continue to UPI App") { _, _ ->
                        runCatching {
                            startActivity(Intent.createChooser(Intent(Intent.ACTION_VIEW, uri), "Choose UPI App"))
                        }.onFailure {
                            analysisResult.text = "No supported UPI app found on this device."
                        }
                    }
                    .show()
            }
        })

        // 6. Emergency SOS 1930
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

package co.workezzy.shield

import android.app.Activity
import android.app.AlertDialog
import android.app.KeyguardManager
import android.app.admin.DevicePolicyManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.text.InputType
import android.util.TypedValue
import android.view.Gravity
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

    private fun dp(value: Int): Int = TypedValue.applyDimension(
        TypedValue.COMPLEX_UNIT_DIP,
        value.toFloat(),
        resources.displayMetrics
    ).toInt()

    private fun applyDarkSystemBars() {
        val bg = Color.parseColor("#0B1026")
        window.statusBarColor = bg
        window.navigationBarColor = bg
    }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        applyDarkSystemBars()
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
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setBackgroundColor(Color.parseColor("#0B1026"))
            setPadding(dp(20), dp(36), dp(20), dp(24))
        }

        // Crisp Workezzy logo badge
        val logoBadge = FrameLayout(this).apply {
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadius = dp(18).toFloat()
            }
            setPadding(dp(18), dp(10), dp(18), dp(10))
            elevation = dp(6).toFloat()
        }
        logoBadge.addView(ImageView(this).apply {
            setImageResource(R.drawable.workezzy_logo)
            adjustViewBounds = true
            scaleType = ImageView.ScaleType.FIT_CENTER
            contentDescription = "Workezzy"
            layoutParams = FrameLayout.LayoutParams(dp(168), dp(44))
        })
        root.addView(logoBadge, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ))

        root.addView(TextView(this).apply {
            text = "Choose a product"
            textSize = 15f
            setTextColor(Color.parseColor("#CBD5E1"))
            gravity = Gravity.CENTER
            setPadding(0, dp(22), 0, dp(20))
        })

        // Name-only elevated gradient cards
        fun productCard(
            title: String,
            startColor: String,
            endColor: String,
            strokeColor: String,
            action: () -> Unit
        ) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(22), dp(22), dp(18), dp(22))
                isClickable = true
                isFocusable = true
                contentDescription = title
                elevation = dp(5).toFloat()
                background = GradientDrawable(
                    GradientDrawable.Orientation.TL_BR,
                    intArrayOf(Color.parseColor(startColor), Color.parseColor(endColor))
                ).apply {
                    cornerRadius = dp(22).toFloat()
                    setStroke(dp(1), Color.parseColor(strokeColor))
                }
                setOnClickListener { action() }
            }

            row.addView(TextView(this).apply {
                text = title
                textSize = 21f
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.WHITE)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            })

            val arrow = TextView(this).apply {
                text = "\u203A"
                textSize = 24f
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.WHITE)
                gravity = Gravity.CENTER
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(Color.parseColor("#26FFFFFF"))
                }
                layoutParams = LinearLayout.LayoutParams(dp(38), dp(38))
            }
            row.addView(arrow)

            val params = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            params.bottomMargin = dp(16)
            root.addView(row, params)
        }

        productCard("Cyber THaD", "#071D18", "#064E3B", "#6610B981") { renderUi() }
        productCard("AI Boardroom", "#1A1033", "#4C1D95", "#66F59E0B") { openProduct("/ai-chiefs") }
        productCard("Hiring", "#0F1B3D", "#1E3A8A", "#6638BDF8") { openProduct("/hiring") }

        val spacer = android.view.View(this).apply {
            layoutParams = LinearLayout.LayoutParams(1, dp(24))
        }
        root.addView(spacer)

        root.addView(TextView(this).apply {
            text = "Workezzy"
            textSize = 12f
            setTextColor(Color.parseColor("#64748B"))
            gravity = Gravity.CENTER
        })

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.parseColor("#0B1026"))
            addView(root)
        })
    }

    @Deprecated("Retain back navigation on supported Android versions")
    override fun onBackPressed() {
        if (showingCompanion) renderLauncher() else super.onBackPressed()
    }

    private fun renderUi() {
        showingCompanion = true
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#0B1026"))
            setPadding(dp(16), dp(18), dp(16), dp(28))
        }

        // Top app bar with back button
        val topBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, 0, 0, dp(14))
        }
        topBar.addView(Button(this).apply {
            text = if (isTamil) "\u2190 \u0BAA\u0BBF\u0BA9\u0BCD" else "\u2190 Back"
            isAllCaps = false
            setTextColor(Color.WHITE)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1E293B"))
                cornerRadius = dp(12).toFloat()
            }
            setPadding(dp(14), dp(8), dp(14), dp(8))
            setOnClickListener { renderLauncher() }
        })
        topBar.addView(TextView(this).apply {
            text = if (isTamil) "\u0B9A\u0BC8\u0BAA\u0BB0\u0BCD\u0B9F\u0BBE\u0B9F\u0BCD" else "Cyber THaD"
            textSize = 20f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(14), 0, 0, 0)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        })
        content.addView(topBar)

        fun cardBox(): LinearLayout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(16), dp(16), dp(16))
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadius = dp(18).toFloat()
            }
            val p = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            p.bottomMargin = dp(14)
            layoutParams = p
            content.addView(this)
        }

        fun addLabel(parent: LinearLayout, value: String, size: Float = 14f, bold: Boolean = false, color: String = "#0F172A"): TextView {
            val tv = TextView(this).apply {
                text = value
                textSize = size
                if (bold) setTypeface(null, Typeface.BOLD)
                setTextColor(Color.parseColor(color))
                setPadding(0, dp(4), 0, dp(6))
            }
            parent.addView(tv)
            return tv
        }

        fun styledButton(parent: LinearLayout, label: String, colorHex: String, onClick: () -> Unit): Button {
            val btn = Button(this).apply {
                text = label
                isAllCaps = false
                setTextColor(Color.WHITE)
                background = GradientDrawable().apply {
                    setColor(Color.parseColor(colorHex))
                    cornerRadius = dp(12).toFloat()
                }
                val p = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                )
                p.topMargin = dp(8)
                layoutParams = p
                setOnClickListener { onClick() }
            }
            parent.addView(btn)
            return btn
        }

        // Card 1: Language & Pairing
        val pairingCard = cardBox()
        styledButton(
            pairingCard,
            if (isTamil) "Switch to English" else "\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD \u0BAE\u0BCA\u0BB4\u0BBF\u0B95\u0BCD\u0B95\u0BC1 \u0BAE\u0BBE\u0BB1\u0BCD\u0BB1\u0BB5\u0BC1\u0BAE\u0BCD",
            "#334155"
        ) { isTamil = !isTamil; renderUi() }

        addLabel(
            pairingCard,
            if (isTamil) "Cyber THaD \u0B9A\u0BBE\u0BA4\u0BA9 \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 (\u0B95\u0B9F\u0BCD\u0B9F\u0BA3 \u0B9A\u0BA8\u0BCD\u0BA4\u0BBE)"
            else "Cyber THaD device connection (paid subscription)",
            15f,
            true
        )
        addLabel(
            pairingCard,
            if (isTamil) "\u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0B9A\u0BA8\u0BCD\u0BA4\u0BBE\u0BB5\u0BC1\u0B9F\u0BA9\u0BCD \u0B9A\u0BC6\u0BAF\u0BB2\u0BBF\u0BAF\u0BC8 \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1. \u0BA4\u0BCA\u0B9F\u0BB0\u0BCD\u0B9A\u0BCD\u0B9A\u0BBF\u0BAF\u0BBE\u0BA9 \u0BAA\u0BBE\u0BA4\u0BC1\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BC8 \u0B87\u0BA4\u0BC1 \u0B89\u0BB1\u0BC1\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BBE\u0BA4\u0BC1."
            else "Pairing connects the app to your subscription. It does not confirm continuous protection.",
            12.5f,
            false,
            "#475569"
        )
        val codeInput = EditText(this).apply {
            hint = if (isTamil) "\u0B9F\u0BBE\u0BB7\u0BCD\u0BAA\u0BCB\u0BB0\u0BCD\u0B9F\u0BBF\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0B92\u0BB0\u0BC1\u0BAE\u0BC1\u0BB1\u0BC8 \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BCD \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BC1" else "One-time pairing code from customer dashboard"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            setTextColor(Color.parseColor("#0F172A"))
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#F8FAFC"))
                cornerRadius = dp(10).toFloat()
                setStroke(dp(1), Color.parseColor("#CBD5E1"))
            }
        }
        pairingCard.addView(codeInput)
        val statusLabel = addLabel(pairingCard, if (isTamil) "\u0B87\u0BA4\u0BC1\u0BB5\u0BB0\u0BC8 \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8." else "Not checked.", 13f, false, "#334155")

        val pairButton = styledButton(
            pairingCard,
            if (isTamil) "\u0B87\u0BA8\u0BCD\u0BA4 Android \u0B9A\u0BBE\u0BA4\u0BA9\u0BA4\u0BCD\u0BA4\u0BC8 \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Pair this Android device",
            "#065F46"
        ) {}
        val statusButton = styledButton(
            pairingCard,
            if (isTamil) "\u0B95\u0B9F\u0BCD\u0B9F\u0BA3 \u0B9A\u0BBE\u0BA4\u0BA9 \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC8 \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Check paid device connection",
            "#0F766E"
        ) {}

        fun busy(value: Boolean) { pairButton.isEnabled = !value; statusButton.isEnabled = !value }
        pairButton.setOnClickListener {
            val code = codeInput.text.toString().trim()
            codeInput.text.clear()
            AlertDialog.Builder(this)
                .setTitle(if (isTamil) "Cyber THaD \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1" else "Connect Cyber THaD")
                .setMessage(if (isTamil) "\u0B87\u0BA8\u0BCD\u0BA4 \u0BA4\u0BCA\u0BB2\u0BC8\u0BAA\u0BC7\u0B9A\u0BBF\u0BAF\u0BC8 \u0B95\u0B9F\u0BCD\u0B9F\u0BA3 \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC1\u0B9F\u0BA9\u0BCD \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBE?" else "Connect this phone to your paid account? Connection status will be sent; personal files will not be uploaded.")
                .setNegativeButton(if (isTamil) "\u0BB0\u0BA4\u0BCD\u0BA4\u0BC1" else "Cancel", null)
                .setPositiveButton(if (isTamil) "\u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Connect") { _, _ ->
                    busy(true)
                    thread {
                        val result = runCatching {
                            val (status, result) = CyberShieldApi.pairCustomerDevice(code)
                            if (status !in 200..299) error("Pairing failed.")
                            val id = result.getString("deviceId")
                            val credential = result.getString("deviceCredential")
                            CustomerDeviceCredential.save(this@MainActivity, id, credential)
                            if (isTamil) "\u0B9A\u0BBE\u0BA4\u0BA9\u0BAE\u0BCD \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1." else "Device connected. Pairing is not proof of protection."
                        }.getOrElse { if (isTamil) "\u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA4\u0BCB\u0BB2\u0BCD\u0BB5\u0BBF." else "Pairing failed. Check the code, subscription or connection." }
                        runOnUiThread { statusLabel.text = result; busy(false) }
                    }
                }.show()
        }
        statusButton.setOnClickListener {
            busy(true)
            thread {
                val result = runCatching {
                    val data = CustomerDeviceCredential.load(this@MainActivity) ?: error("Not paired")
                    val (status, _) = CyberShieldApi.checkCustomerDevice(data.first, data.second)
                    if (status in 200..299) {
                        if (isTamil) "\u0B9A\u0BA8\u0BCD\u0BA4\u0BBE\u0BB5\u0BC1\u0BAE\u0BCD \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0BAE\u0BCD \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA9." else "Subscription and connection verified."
                    } else {
                        if (isTamil) "\u0B9A\u0BBE\u0BA4\u0BA9\u0BAE\u0BCD \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8." else "Not connected or subscription inactive."
                    }
                }.getOrElse { if (isTamil) "\u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC8 \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8." else "Unable to verify connection." }
                runOnUiThread { statusLabel.text = result; busy(false) }
            }
        }

        styledButton(
            pairingCard,
            if (isTamil) "\u0B9A\u0BBE\u0BA4\u0BA9\u0BAA\u0BCD \u0BAA\u0BBE\u0BA4\u0BC1\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BC8\u0B9A\u0BCD \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Check Device Lock & Encryption",
            "#1E3A8A"
        ) {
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

        addLabel(
            pairingCard,
            if (isTamil) "\u0B87\u0BA8\u0BCD\u0BA4 \u0BAE\u0BC1\u0BA9\u0BCD\u0BA9\u0BCB\u0B9F\u0BCD\u0B9F\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD VPN \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0B85\u0BB4\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA4\u0B9F\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8."
            else "VPN and call blocking are not enabled in this preview.",
            12f,
            false,
            "#64748B"
        )

        // Card 2: Message / QR / UPI Analyzer
        val analyzerCard = cardBox()
        addLabel(
            analyzerCard,
            if (isTamil) "\u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF / QR / \u0BB5\u0BBE\u0B9F\u0BCD\u0BB8\u0BCD\u0B85\u0BAA\u0BCD \u0B86\u0BAF\u0BCD\u0BB5\u0BC1" else "Message, WhatsApp & QR Analyzer",
            15f,
            true
        )
        val msgBox = EditText(this).apply {
            hint = if (isTamil) "\u0B9A\u0BA8\u0BCD\u0BA4\u0BC7\u0B95 \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 upi://pay QR \u0B89\u0BB3\u0BCD\u0BB3\u0BBF\u0B9F\u0BB5\u0BC1\u0BAE\u0BCD" else "Paste SMS, WhatsApp text, or upi://pay QR"
            setTextColor(Color.parseColor("#0F172A"))
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#F8FAFC"))
                cornerRadius = dp(10).toFloat()
                setStroke(dp(1), Color.parseColor("#CBD5E1"))
            }
            if (intent.action == Intent.ACTION_SEND && intent.type == "text/plain") {
                val shared = runCatching { intent.getStringExtra(Intent.EXTRA_TEXT) }.getOrNull()
                if (!shared.isNullOrBlank()) setText(shared.take(4096))
            }
        }
        analyzerCard.addView(msgBox)
        val analysisResult = addLabel(analyzerCard, "", 13f, false, "#334155")

        styledButton(
            analyzerCard,
            if (isTamil) "\u0B86\u0BAF\u0BCD\u0BB5\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BC1 \u0BA4\u0BAE\u0BBF\u0BB4\u0BCD \u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8 \u0B92\u0BB2\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Analyze Threat & Speak Tamil Warning",
            "#4C1D95"
        ) {
            val text = msgBox.text.toString()
            val res = RuleStore.analyzeMessageLocally(text)
            val findings = res.optJSONArray("findings")
            val score = res.optInt("riskScore", 0)
            val msg = if (findings != null && findings.length() > 0) {
                val advice = res.optString("tamilAdvice")
                speakTamil(advice)
                "Local heuristic score $score/100 (not a guarantee): ${findings.join(", ")}\n$advice"
            } else {
                if (isTamil) "\u0B85\u0BB1\u0BBF\u0BAF\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BAE\u0BCB\u0B9A\u0B9F\u0BBF \u0BAE\u0BC1\u0BB1\u0BC8 \u0BAA\u0BCA\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8." else "No local scam pattern matched. This does not establish safety. Verify the sender independently."
            }
            analysisResult.text = msg
        }

        styledButton(
            analyzerCard,
            if (isTamil) "UPI Shield \u2014 \u0BAA\u0BA3\u0BAE\u0BCD \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1\u0BAE\u0BCD \u0BAE\u0BC1\u0BA9\u0BCD \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "UPI Shield \u2014 Check Payee & Open UPI App",
            "#0284C7"
        ) {
            val raw = msgBox.text.toString().trim()
            if (!raw.startsWith("upi://pay", ignoreCase = true)) {
                analysisResult.text = if (isTamil) "upi://pay QR \u0B89\u0BB0\u0BC8\u0BAF\u0BC8 \u0B89\u0BB3\u0BCD\u0BB3\u0BBF\u0B9F\u0BB5\u0BC1\u0BAE\u0BCD." else "Paste or share a upi://pay QR string to verify before opening your UPI app."
                return@styledButton
            }
            val uri = runCatching { Uri.parse(raw) }.getOrNull()
            val pa = uri?.getQueryParameter("pa").orEmpty()
            val pn = uri?.getQueryParameter("pn").orEmpty()
            val tn = uri?.getQueryParameter("tn").orEmpty()
            val refundTrap = Regex("refund|cashback|receive|prize|kyc|unlock", RegexOption.IGNORE_CASE).containsMatchIn(tn)
            val summary = buildString {
                append(if (isTamil) "\u0BAA\u0BC6\u0BB1\u0BC1\u0BA8\u0BB0\u0BCD UPI: $pa" else "Payee UPI: $pa")
                if (pn.isNotBlank()) append("\nName: $pn")
                if (refundTrap) append("\nWARNING: Note contains refund/receive wording. Scanning a QR sends money, not receives.")
                append(if (isTamil) "\n\u0B95\u0BC1\u0BB1\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1: \u0BA4\u0BC6\u0BB0\u0BBF\u0BAF\u0BBE\u0BA4 \u0BAA\u0BC6\u0BB1\u0BC1\u0BA8\u0BB0\u0BCD\u0B95\u0BB3\u0BCD \u0BAA\u0BBE\u0BA4\u0BC1\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BBE\u0BA9\u0BB5\u0BB0\u0BCD\u0B95\u0BB3\u0BCD \u0B8E\u0BA9 \u0B89\u0BB1\u0BC1\u0BA4\u0BBF \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8." else "\nNote: Unknown payees are NOT guaranteed safe. Verify before entering UPI PIN.")
            }
            if (refundTrap) speakTamil("\u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8! \u0BAA\u0BA3\u0BAE\u0BCD \u0BAA\u0BC6\u0BB1 QR \u0BB8\u0BCD\u0B95\u0BC7\u0BA9\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BA4\u0BCD \u0BA4\u0BC7\u0BB5\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.")
            AlertDialog.Builder(this@MainActivity)
                .setTitle("UPI Shield Review")
                .setMessage(summary)
                .setNegativeButton(if (isTamil) "\u0BB0\u0BA4\u0BCD\u0BA4\u0BC1" else "Cancel", null)
                .setPositiveButton(if (isTamil) "UPI \u0B9A\u0BC6\u0BAF\u0BB2\u0BBF\u0BAF\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B9F\u0BB0\u0BB5\u0BC1\u0BAE\u0BCD" else "Continue to UPI App") { _, _ ->
                    runCatching {
                        startActivity(Intent.createChooser(Intent(Intent.ACTION_VIEW, uri), "Choose UPI App"))
                    }.onFailure {
                        analysisResult.text = "No supported UPI app found on this device."
                    }
                }
                .show()
        }

        // Card 3: Emergency SOS
        val sosCard = cardBox()
        styledButton(
            sosCard,
            if (isTamil) "\u0B85\u0BB5\u0B9A\u0BB0 \u0B89\u0BA4\u0BB5\u0BBF SOS \u2014 1930" else "Emergency Cyber SOS \u2014 Call 1930",
            "#B91C1C"
        ) {
            startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:1930")))
        }

        setContentView(ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#0B1026"))
            addView(content)
        })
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

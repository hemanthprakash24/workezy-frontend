package co.workezzy.shield

import android.app.Activity
import android.app.AlertDialog
import android.app.KeyguardManager
import android.app.admin.DevicePolicyManager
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
import android.view.View
import android.view.WindowManager
import android.widget.*
import java.util.Locale
import kotlin.concurrent.thread

class MainActivity : Activity(), TextToSpeech.OnInitListener {
    private enum class Screen { LAUNCHER, CYBER_THAD, AI_BOARDROOM, HIRING }

    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var isTamil = false
    private val vpnRequestCode = 9001
    private var currentScreen: Screen = Screen.LAUNCHER

    private fun dp(value: Int): Int = TypedValue.applyDimension(
        TypedValue.COMPLEX_UNIT_DIP,
        value.toFloat(),
        resources.displayMetrics
    ).toInt()

    private fun applyDarkSystemBars(hex: String = "#0B1026") {
        val bg = Color.parseColor(hex)
        window.statusBarColor = bg
        window.navigationBarColor = bg
    }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        applyDarkSystemBars()
        tts = TextToSpeech(this, this)
        if (intent.action == Intent.ACTION_SEND && intent.type == "text/plain") {
            renderCyberThad()
        } else {
            renderLauncher()
        }
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val res = tts?.setLanguage(Locale("ta", "IN"))
            ttsReady = res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED
        }
    }

    private fun speakTamil(message: String) {
        if (isTamil && ttsReady) {
            tts?.speak(message, TextToSpeech.QUEUE_FLUSH, null, "cybershield_ta")
        }
    }

    private fun openExternalSecure(path: String) {
        val approved = setOf(
            "/cybershield",
            "/ai-chiefs",
            "/ai-chiefs/login",
            "/ai-chiefs/login?workspace=ai-ceo",
            "/ai-chiefs/login?workspace=ai-cso",
            "/agency/ai-ceo",
            "/agency/ai-cso",
            "/hiring",
            "/jobs",
            "/agency/login",
            "/candidate/login"
        )
        if (path !in approved) return
        runCatching {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.workezzy.co.in$path")))
        }.onFailure {
            Toast.makeText(this, "No browser found to open workezzy.co.in.", Toast.LENGTH_LONG).show()
        }
    }

    private fun makeCard(
        startColor: String,
        endColor: String,
        strokeColor: String,
        radiusDp: Int = 20,
        padH: Int = 20,
        padV: Int = 18
    ): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(dp(padH), dp(padV), dp(padH), dp(padV))
        elevation = dp(4).toFloat()
        background = GradientDrawable(
            GradientDrawable.Orientation.TL_BR,
            intArrayOf(Color.parseColor(startColor), Color.parseColor(endColor))
        ).apply {
            cornerRadius = dp(radiusDp).toFloat()
            setStroke(dp(1), Color.parseColor(strokeColor))
        }
    }

    private fun makeAppBar(
        title: String,
        accentBg: String,
        rightView: View? = null
    ): LinearLayout {
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, dp(4), 0, dp(16))
        }
        val backBtn = TextView(this).apply {
            text = "\u2190 Back"
            textSize = 14f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(dp(14), dp(8), dp(14), dp(8))
            isClickable = true
            isFocusable = true
            background = GradientDrawable().apply {
                setColor(Color.parseColor(accentBg))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#33FFFFFF"))
            }
            setOnClickListener { renderLauncher() }
        }
        bar.addView(backBtn)

        bar.addView(TextView(this).apply {
            text = title
            textSize = 20f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            setPadding(dp(14), 0, dp(8), 0)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        })

        if (rightView != null) {
            bar.addView(rightView)
        }
        return bar
    }

    private fun makePillButton(
        label: String,
        bgColor: String,
        strokeColor: String? = null,
        textColor: String = "#FFFFFF",
        onClick: () -> Unit
    ): Button = Button(this).apply {
        text = label
        isAllCaps = false
        textSize = 14f
        setTypeface(null, Typeface.BOLD)
        setTextColor(Color.parseColor(textColor))
        minHeight = dp(46)
        background = GradientDrawable().apply {
            setColor(Color.parseColor(bgColor))
            cornerRadius = dp(14).toFloat()
            if (strokeColor != null) setStroke(dp(1), Color.parseColor(strokeColor))
        }
        setPadding(dp(14), dp(10), dp(14), dp(10))
        setOnClickListener { onClick() }
    }

    // -------------------------------------------------------------------------
    // SCREEN 1: WORKZEEY HOME LAUNCHER (Logo + Welcome + 3 Name-Only Cards)
    // -------------------------------------------------------------------------
    private fun renderLauncher() {
        currentScreen = Screen.LAUNCHER
        applyDarkSystemBars("#0B1026")

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setBackgroundColor(Color.parseColor("#0B1026"))
            setPadding(dp(20), dp(36), dp(20), dp(24))
        }

        // Workezzy Logo Badge
        val logoBadge = FrameLayout(this).apply {
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadius = dp(18).toFloat()
            }
            setPadding(dp(20), dp(11), dp(20), dp(11))
            elevation = dp(6).toFloat()
        }
        logoBadge.addView(ImageView(this).apply {
            setImageResource(R.drawable.workezzy_logo)
            adjustViewBounds = true
            scaleType = ImageView.ScaleType.FIT_CENTER
            contentDescription = "Workezzy"
            layoutParams = FrameLayout.LayoutParams(dp(168), dp(42))
        })
        root.addView(logoBadge, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ))

        // Welcome Message
        root.addView(TextView(this).apply {
            text = "Welcome to Workezzy"
            textSize = 22f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(0, dp(22), 0, dp(4))
        })
        root.addView(TextView(this).apply {
            text = "Choose a product to get started"
            textSize = 14f
            setTextColor(Color.parseColor("#94A3B8"))
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, dp(24))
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

            row.addView(TextView(this).apply {
                text = "\u203A"
                textSize = 24f
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.WHITE)
                gravity = Gravity.CENTER
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(Color.parseColor("#29FFFFFF"))
                }
                layoutParams = LinearLayout.LayoutParams(dp(38), dp(38))
            })

            val params = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            params.bottomMargin = dp(16)
            root.addView(row, params)
        }

        productCard("Cyber THaD", "#06251D", "#065F46", "#8010B981") { renderCyberThad() }
        productCard("AI Boardroom", "#1E103C", "#5B21B6", "#80F59E0B") { renderAiBoardroom() }
        productCard("Hiring", "#0D1E45", "#1D4ED8", "#8038BDF8") { renderHiring() }

        root.addView(View(this).apply {
            layoutParams = LinearLayout.LayoutParams(1, dp(18))
        })

        root.addView(TextView(this).apply {
            text = "Workezzy"
            textSize = 12f
            setTextColor(Color.parseColor("#475569"))
            gravity = Gravity.CENTER
        })

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.parseColor("#0B1026"))
            addView(root)
        })
    }

    // -------------------------------------------------------------------------
    // SCREEN 2: CYBER THaD (Native Dark Emerald Security App UX)
    // -------------------------------------------------------------------------
    private fun renderCyberThad() {
        currentScreen = Screen.CYBER_THAD
        applyDarkSystemBars("#051914")

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#051914"))
            setPadding(dp(16), dp(16), dp(16), dp(28))
        }

        // Compact segmented language toggle: EN | தமிழ்
        val langToggle = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(3), dp(3), dp(3), dp(3))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#0A2E25"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#3310B981"))
            }
        }
        fun langChip(label: String, selected: Boolean, onTap: () -> Unit) = TextView(this).apply {
            text = label
            textSize = 11.5f
            setTypeface(null, Typeface.BOLD)
            setTextColor(if (selected) Color.parseColor("#051914") else Color.parseColor("#A7F3D0"))
            gravity = Gravity.CENTER
            setPadding(dp(10), dp(6), dp(10), dp(6))
            isClickable = true
            background = GradientDrawable().apply {
                setColor(if (selected) Color.parseColor("#34D399") else Color.TRANSPARENT)
                cornerRadius = dp(9).toFloat()
            }
            setOnClickListener { onTap() }
        }
        langToggle.addView(langChip("EN", !isTamil) { if (isTamil) { isTamil = false; renderCyberThad() } })
        langToggle.addView(langChip("\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD", isTamil) { if (!isTamil) { isTamil = true; renderCyberThad() } })

        content.addView(makeAppBar(if (isTamil) "\u0B9A\u0BC8\u0BAA\u0BB0\u0BCD THaD" else "Cyber THaD", "#0A2E25", langToggle))

        // Status hero card
        val hero = makeCard("#064E3B", "#043326", "#6634D399", 20, 18, 16)
        hero.addView(TextView(this).apply {
            text = if (isTamil) "\u0B9F\u0BBF\u0B9C\u0BBF\u0B9F\u0BCD\u0B9F\u0BB2\u0BCD \u0BAA\u0BBE\u0BA4\u0BC1\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BC1" else "Digital Safety"
            textSize = 17f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
        })
        hero.addView(TextView(this).apply {
            text = if (isTamil) {
                "\u0B9A\u0BA8\u0BCD\u0BA4\u0BC7\u0B95 \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF\u0B95\u0BB3\u0BCD, UPI QR \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0B9A\u0BBE\u0BA4\u0BA9 \u0BA8\u0BBF\u0BB2\u0BC8\u0BAF\u0BC8 \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."
            } else {
                "Check suspicious messages, UPI QR links, and device security settings."
            }
            textSize = 13f
            setTextColor(Color.parseColor("#A7F3D0"))
            setPadding(0, dp(4), 0, 0)
        })
        val heroParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
        heroParams.bottomMargin = dp(14)
        content.addView(hero, heroParams)

        // Card 1: Device Check & Pairing
        val pairingCard = makeCard("#0B241E", "#091E19", "#3310B981", 18, 16, 16)
        pairingCard.addView(TextView(this).apply {
            text = if (isTamil) "\u0B9A\u0BBE\u0BA4\u0BA9 \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1" else "Device Pairing"
            textSize = 15.5f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
        })
        pairingCard.addView(TextView(this).apply {
            text = if (isTamil) {
                "\u0B95\u0B9F\u0BCD\u0B9F\u0BA3 \u0B9A\u0BA8\u0BCD\u0BA4\u0BBE\u0BB5\u0BC1\u0B9F\u0BA9\u0BCD \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD. \u0BA4\u0BCA\u0B9F\u0BB0\u0BCD\u0B9A\u0BCD\u0B9A\u0BBF\u0BAF\u0BBE\u0BA9 \u0BAA\u0BBE\u0BA4\u0BC1\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BC8 \u0B89\u0BB1\u0BC1\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BBE\u0BA4\u0BC1."
            } else {
                "Connect to your paid subscription. Pairing is not proof of continuous protection."
            }
            textSize = 12f
            setTextColor(Color.parseColor("#94A3B8"))
            setPadding(0, dp(3), 0, dp(10))
        })

        val codeInput = EditText(this).apply {
            hint = if (isTamil) "\u0B92\u0BB0\u0BC1\u0BAE\u0BC1\u0BB1\u0BC8 \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BCD \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BC1" else "One-time pairing code"
            setHintTextColor(Color.parseColor("#64748B"))
            setTextColor(Color.WHITE)
            textSize = 14f
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#051914"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#4D10B981"))
            }
        }
        pairingCard.addView(codeInput)

        val statusLabel = TextView(this).apply {
            text = if (isTamil) "\u0BA8\u0BBF\u0BB2\u0BC8: \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8" else "Status: Not checked"
            textSize = 12f
            setTextColor(Color.parseColor("#A7F3D0"))
            setPadding(0, dp(8), 0, dp(8))
        }
        pairingCard.addView(statusLabel)

        val pairButton = makePillButton(
            if (isTamil) "\u0B9A\u0BBE\u0BA4\u0BA9\u0BA4\u0BCD\u0BA4\u0BC8 \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Pair this Android device",
            "#10B981",
            null,
            "#051914"
        ) {}
        val statusButton = makePillButton(
            if (isTamil) "\u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC8 \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Check paid connection",
            "#0F3D32",
            "#4D34D399"
        ) {}
        val lockButton = makePillButton(
            if (isTamil) "\u0BAA\u0BC2\u0B9F\u0BCD\u0B9F\u0BC1 & \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BBE\u0B95\u0BCD\u0B95\u0BAE\u0BCD \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD" else "Check device lock & encryption",
            "#172554",
            "#4D38BDF8"
        ) {
            val parts = mutableListOf<String>()
            runCatching { getSystemService(KeyguardManager::class.java).isDeviceSecure }
                .getOrNull()?.let { parts.add(if (it) "Screen lock: ON" else "Screen lock: OFF") }
            when (runCatching { getSystemService(DevicePolicyManager::class.java).storageEncryptionStatus }.getOrNull()) {
                DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE,
                DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_PER_USER,
                DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_DEFAULT_KEY -> parts.add("Encryption: ON")
                DevicePolicyManager.ENCRYPTION_STATUS_INACTIVE -> parts.add("Encryption: OFF")
            }
            statusLabel.text = parts.joinToString("  •  ").ifBlank { "Settings unavailable" }
        }

        fun busy(value: Boolean) { pairButton.isEnabled = !value; statusButton.isEnabled = !value }
        pairButton.setOnClickListener {
            val code = codeInput.text.toString().trim()
            codeInput.text.clear()
            AlertDialog.Builder(this)
                .setTitle(if (isTamil) "Cyber THaD \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1" else "Connect Cyber THaD")
                .setMessage(if (isTamil) "\u0B87\u0BA8\u0BCD\u0BA4 \u0BA4\u0BCA\u0BB2\u0BC8\u0BAA\u0BC7\u0B9A\u0BBF\u0BAF\u0BC8 \u0B95\u0B9F\u0BCD\u0B9F\u0BA3 \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC1\u0B9F\u0BA9\u0BCD \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBE?" else "Connect this phone to your paid account? Personal files will not be uploaded.")
                .setNegativeButton(if (isTamil) "\u0BB0\u0BA4\u0BCD\u0BA4\u0BC1" else "Cancel", null)
                .setPositiveButton(if (isTamil) "\u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" else "Connect") { _, _ ->
                    busy(true)
                    thread {
                        val result = runCatching {
                            val (status, result) = CyberShieldApi.pairCustomerDevice(code)
                            if (status !in 200..299) error("Pairing failed.")
                            CustomerDeviceCredential.save(this@MainActivity, result.getString("deviceId"), result.getString("deviceCredential"))
                            if (isTamil) "\u0B9A\u0BBE\u0BA4\u0BA9\u0BAE\u0BCD \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1." else "Device connected."
                        }.getOrElse { if (isTamil) "\u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA4\u0BCB\u0BB2\u0BCD\u0BB5\u0BBF." else "Pairing failed. Check code or subscription." }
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
                        if (isTamil) "\u0B9A\u0BA8\u0BCD\u0BA4\u0BBE \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1." else "Subscription & connection verified."
                    } else {
                        if (isTamil) "\u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8." else "Not connected or subscription inactive."
                    }
                }.getOrElse { if (isTamil) "\u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8." else "Unable to verify connection." }
                runOnUiThread { statusLabel.text = result; busy(false) }
            }
        }

        val btnLp = {
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(8) }
        }
        pairingCard.addView(pairButton, btnLp())
        pairingCard.addView(statusButton, btnLp())
        pairingCard.addView(lockButton, btnLp())

        pairingCard.addView(TextView(this).apply {
            text = if (isTamil) "VPN & \u0B85\u0BB4\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA4\u0B9F\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B87\u0BA8\u0BCD\u0BA4 \u0BAE\u0BC1\u0BA9\u0BCD\u0BA9\u0BCB\u0B9F\u0BCD\u0B9F\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8." else "VPN and call blocking are not enabled in this preview."
            textSize = 11.5f
            setTextColor(Color.parseColor("#64748B"))
            setPadding(0, dp(8), 0, 0)
        })
        val p1 = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
        p1.bottomMargin = dp(14)
        content.addView(pairingCard, p1)

        // Card 2: Scam & UPI Analyzer
        val analyzerCard = makeCard("#0B241E", "#091E19", "#3310B981", 18, 16, 16)
        analyzerCard.addView(TextView(this).apply {
            text = if (isTamil) "\u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF / QR \u0B86\u0BAF\u0BCD\u0BB5\u0BC1" else "Scam & UPI Analyzer"
            textSize = 15.5f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            setPadding(0, 0, 0, dp(8))
        })

        val msgBox = EditText(this).apply {
            hint = if (isTamil) "SMS, WhatsApp \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 upi://pay QR" else "Paste SMS, WhatsApp text, or upi://pay QR"
            setHintTextColor(Color.parseColor("#64748B"))
            setTextColor(Color.WHITE)
            textSize = 14f
            minLines = 2
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#051914"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#4D10B981"))
            }
            if (intent.action == Intent.ACTION_SEND && intent.type == "text/plain") {
                val shared = runCatching { intent.getStringExtra(Intent.EXTRA_TEXT) }.getOrNull()
                if (!shared.isNullOrBlank()) setText(shared.take(4096))
            }
        }
        analyzerCard.addView(msgBox)

        val analysisResult = TextView(this).apply {
            text = ""
            textSize = 12.5f
            setTextColor(Color.parseColor("#FDE68A"))
            setPadding(0, dp(6), 0, dp(2))
        }
        analyzerCard.addView(analysisResult)

        analyzerCard.addView(makePillButton(
            if (isTamil) "\u0B86\u0BAF\u0BCD\u0BB5\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BC1 \u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8 \u0B92\u0BB2\u0BBF" else "Analyze message or link",
            "#5B21B6",
            "#66A78BFA"
        ) {
            val res = RuleStore.analyzeMessageLocally(msgBox.text.toString())
            val findings = res.optJSONArray("findings")
            val score = res.optInt("riskScore", 0)
            analysisResult.text = if (findings != null && findings.length() > 0) {
                if (isTamil) {
                    val advice = res.optString("tamilAdvice")
                    speakTamil(advice)
                    "Risk $score/100: ${findings.join(", ")}\n$advice"
                } else {
                    "Local risk score: $score/100 (heuristic, not a guarantee)\nFlags: ${findings.join(", ")}"
                }
            } else {
                if (isTamil) "\u0B85\u0BB1\u0BBF\u0BAF\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BAE\u0BCB\u0B9A\u0B9F\u0BBF \u0BAE\u0BC1\u0BB1\u0BC8 \u0B87\u0BB2\u0BCD\u0BB2\u0BC8." else "No local scam pattern matched. Always verify unknown senders independently."
            }
        }, btnLp())

        analyzerCard.addView(makePillButton(
            if (isTamil) "UPI Shield \u2014 \u0BAA\u0BC6\u0BB1\u0BC1\u0BA8\u0BB0\u0BCD \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD" else "UPI Shield \u2014 Verify payee",
            "#0369A1",
            "#6638BDF8"
        ) {
            val raw = msgBox.text.toString().trim()
            if (!raw.startsWith("upi://pay", ignoreCase = true)) {
                analysisResult.text = if (isTamil) "upi://pay QR \u0B89\u0BB0\u0BC8\u0BAF\u0BC8 \u0B89\u0BB3\u0BCD\u0BB3\u0BBF\u0B9F\u0BB5\u0BC1\u0BAE\u0BCD." else "Paste a upi://pay QR string to verify before opening your UPI app."
                return@makePillButton
            }
            val uri = runCatching { Uri.parse(raw) }.getOrNull()
            val pa = uri?.getQueryParameter("pa").orEmpty()
            val pn = uri?.getQueryParameter("pn").orEmpty()
            val tn = uri?.getQueryParameter("tn").orEmpty()
            val refundTrap = Regex("refund|cashback|receive|prize|kyc|unlock", RegexOption.IGNORE_CASE).containsMatchIn(tn)
            val summary = buildString {
                append(if (isTamil) "\u0BAA\u0BC6\u0BB1\u0BC1\u0BA8\u0BB0\u0BCD UPI: $pa" else "Payee UPI: $pa")
                if (pn.isNotBlank()) append("\nName: $pn")
                if (refundTrap) append("\nWARNING: Refund/receive wording detected. Scanning a QR sends money.")
                append(if (isTamil) "\n\u0BA4\u0BC6\u0BB0\u0BBF\u0BAF\u0BBE\u0BA4 \u0BAA\u0BC6\u0BB1\u0BC1\u0BA8\u0BB0\u0BCD\u0B95\u0BB3\u0BC8 \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD." else "\nVerify before entering your UPI PIN.")
            }
            if (refundTrap) speakTamil("\u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8! \u0BAA\u0BA3\u0BAE\u0BCD \u0BAA\u0BC6\u0BB1 QR \u0BB8\u0BCD\u0B95\u0BC7\u0BA9\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BA4\u0BCD \u0BA4\u0BC7\u0BB5\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.")
            AlertDialog.Builder(this@MainActivity)
                .setTitle("UPI Shield Review")
                .setMessage(summary)
                .setNegativeButton(if (isTamil) "\u0BB0\u0BA4\u0BCD\u0BA4\u0BC1" else "Cancel", null)
                .setPositiveButton(if (isTamil) "UPI \u0B9A\u0BC6\u0BAF\u0BB2\u0BBF" else "Continue to UPI App") { _, _ ->
                    runCatching { startActivity(Intent.createChooser(Intent(Intent.ACTION_VIEW, uri), "Choose UPI App")) }
                        .onFailure { analysisResult.text = "No supported UPI app found." }
                }
                .show()
        }, btnLp())

        val p2 = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
        p2.bottomMargin = dp(14)
        content.addView(analyzerCard, p2)

        // Card 3: Emergency SOS
        val sosCard = makeCard("#450A0A", "#7F1D1D", "#80F87171", 18, 16, 14)
        sosCard.addView(makePillButton(
            if (isTamil) "\u0B85\u0BB5\u0B9A\u0BB0 \u0B89\u0BA4\u0BB5\u0BBF SOS \u2014 1930" else "Emergency Cyber SOS \u2014 Call 1930",
            "#DC2626"
        ) {
            startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:1930")))
        })
        content.addView(sosCard)

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.parseColor("#051914"))
            addView(content)
        })
    }

    // -------------------------------------------------------------------------
    // SCREEN 3: AI BOARDROOM (Native Mobile Screen — No Web Page Dump!)
    // -------------------------------------------------------------------------
    private fun renderAiBoardroom() {
        currentScreen = Screen.AI_BOARDROOM
        applyDarkSystemBars("#160B2E")

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#160B2E"))
            setPadding(dp(18), dp(16), dp(18), dp(28))
        }

        content.addView(makeAppBar("AI Boardroom", "#2B1459"))

        content.addView(TextView(this).apply {
            text = "Choose your AI executive"
            textSize = 14f
            setTextColor(Color.parseColor("#DDD6FE"))
            setPadding(dp(2), 0, 0, dp(18))
        })

        fun agentCard(
            name: String,
            price: String,
            workspacePath: String,
            startColor: String,
            endColor: String,
            strokeColor: String
        ) {
            val card = makeCard(startColor, endColor, strokeColor, 22, 20, 20)

            val top = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
            }
            top.addView(TextView(this).apply {
                text = name
                textSize = 20f
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.WHITE)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            })
            top.addView(TextView(this).apply {
                text = price
                textSize = 12f
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.parseColor("#FDE68A"))
                setPadding(dp(10), dp(4), dp(10), dp(4))
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#33F59E0B"))
                    cornerRadius = dp(99).toFloat()
                }
            })
            card.addView(top)

            val lp = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(14) }
            card.addView(makePillButton(
                "Open Workspace",
                "#F59E0B",
                null,
                "#1A1033"
            ) { openExternalSecure(workspacePath) }, lp)

            val cardLp = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(16) }
            content.addView(card, cardLp)
        }

        agentCard("AI CEO", "\u20B94,999/mo", "/ai-chiefs/login?workspace=ai-ceo", "#2E1065", "#4C1D95", "#66F59E0B")
        agentCard("AI Chief Sales Officer", "\u20B93,999/mo", "/ai-chiefs/login?workspace=ai-cso", "#2E1065", "#5B21B6", "#66C084FC")

        content.addView(makePillButton(
            "View Plans & Bundles",
            "#2B1459",
            "#66DDD6FE"
        ) { openExternalSecure("/ai-chiefs") },
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(4) }
        )

        content.addView(TextView(this).apply {
            text = "Sign-in and plan checkout open securely in your browser. Return anytime with your phone\u2019s back gesture."
            textSize = 11.5f
            setTextColor(Color.parseColor("#A78BFA"))
            gravity = Gravity.CENTER
            setPadding(dp(8), dp(18), dp(8), 0)
        })

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.parseColor("#160B2E"))
            addView(content)
        })
    }

    // -------------------------------------------------------------------------
    // SCREEN 4: HIRING (Native Mobile Screen — Two Clean Name-Only Cards)
    // -------------------------------------------------------------------------
    private fun renderHiring() {
        currentScreen = Screen.HIRING
        applyDarkSystemBars("#0B1026")

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#0B1026"))
            setPadding(dp(18), dp(16), dp(18), dp(28))
        }

        content.addView(makeAppBar("Hiring", "#172554"))

        content.addView(TextView(this).apply {
            text = "Choose how you want to continue"
            textSize = 14f
            setTextColor(Color.parseColor("#CBD5E1"))
            setPadding(dp(2), 0, 0, dp(22))
        })

        fun roleCard(
            title: String,
            path: String,
            startColor: String,
            endColor: String,
            strokeColor: String
        ) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(22), dp(26), dp(18), dp(26))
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
                setOnClickListener { openExternalSecure(path) }
            }
            row.addView(TextView(this).apply {
                text = title
                textSize = 21f
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.WHITE)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            })
            row.addView(TextView(this).apply {
                text = "\u203A"
                textSize = 24f
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.WHITE)
                gravity = Gravity.CENTER
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(Color.parseColor("#29FFFFFF"))
                }
                layoutParams = LinearLayout.LayoutParams(dp(38), dp(38))
            })
            val lp = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(16) }
            content.addView(row, lp)
        }

        roleCard("Candidate", "/jobs", "#0B2347", "#0284C7", "#8038BDF8")
        roleCard("HireSmart (Recruiter)", "/agency/login", "#17123B", "#4F46E5", "#80818CF8")

        content.addView(TextView(this).apply {
            text = "Job search and sign-in open securely in your browser."
            textSize = 11.5f
            setTextColor(Color.parseColor("#64748B"))
            gravity = Gravity.CENTER
            setPadding(dp(8), dp(14), dp(8), 0)
        })

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.parseColor("#0B1026"))
            addView(content)
        })
    }

    @Deprecated("Retain back navigation on supported Android versions")
    override fun onBackPressed() {
        if (currentScreen != Screen.LAUNCHER) {
            renderLauncher()
        } else {
            super.onBackPressed()
        }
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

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
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.*
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale
import kotlin.concurrent.thread
import org.json.JSONObject

class MainActivity : Activity(), TextToSpeech.OnInitListener {
    private enum class Screen { LAUNCHER, CYBER_THAD, AI_BOARDROOM, HIRING, CANDIDATE_JOBS, JOB_DETAIL, HIRESMART, IN_APP_WEB }

    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var isTamil = false
    private val vpnRequestCode = 9001
    private val fileChooserRequestCode = 9002
    private var currentScreen: Screen = Screen.LAUNCHER
    private var webReturnScreen: Screen = Screen.LAUNCHER
    private var activeWebView: WebView? = null
    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null
    private var lastJobsList: List<JSONObject> = emptyList()
    private var lastJobQuery: String = ""
    private var lastJobCity: String = ""
    private var lastJobExp: String = "all"
    private var selectedJob: JSONObject? = null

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

    private fun destroyWebView() {
        activeWebView?.let { wv ->
            runCatching {
                wv.stopLoading()
                wv.loadUrl("about:blank")
                wv.destroy()
            }
        }
        activeWebView = null
    }

    private fun returnFromWeb() {
        val target = webReturnScreen
        destroyWebView()
        when (target) {
            Screen.CYBER_THAD -> renderCyberThad()
            Screen.AI_BOARDROOM -> renderAiBoardroom()
            Screen.HIRING -> renderHiring()
            Screen.CANDIDATE_JOBS -> renderCandidateJobs(autoFetch = false)
            Screen.JOB_DETAIL -> selectedJob?.let { renderJobDetail(it) } ?: renderCandidateJobs(autoFetch = false)
            Screen.HIRESMART -> renderHireSmart()
            Screen.LAUNCHER, Screen.IN_APP_WEB -> renderLauncher()
        }
    }

    private fun openInApp(path: String, title: String, accentHex: String, returnTo: Screen) {
        val approved = setOf(
            "/cybershield",
            "/cybershield/dashboard",
            "/ai-chiefs",
            "/ai-chiefs/login",
            "/ai-chiefs/login?workspace=ai-ceo",
            "/ai-chiefs/login?workspace=ai-cso",
            "/agency/ai-ceo",
            "/agency/ai-cso",
            "/agency/my-work",
            "/hiring",
            "/jobs",
            "/agency/login",
            "/candidate/login",
            "/candidate"
        )
        val cleanPath = if (path in approved) path else return
        destroyWebView()
        webReturnScreen = returnTo
        currentScreen = Screen.IN_APP_WEB
        applyDarkSystemBars(accentHex)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor(accentHex))
            fitsSystemWindows = true
        }

        val homeBtn = TextView(this).apply {
            text = "Home"
            textSize = 12f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(dp(11), dp(6), dp(11), dp(6))
            isClickable = true
            isFocusable = true
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#26FFFFFF"))
                cornerRadius = dp(10).toFloat()
            }
            setOnClickListener {
                destroyWebView()
                renderLauncher()
            }
        }

        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.parseColor(accentHex))
            setPadding(dp(12), dp(10), dp(12), dp(10))
        }

        val backBtn = TextView(this).apply {
            text = "\u2190 Back"
            textSize = 12.5f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(dp(11), dp(6), dp(11), dp(6))
            isClickable = true
            isFocusable = true
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#26FFFFFF"))
                cornerRadius = dp(10).toFloat()
            }
            setOnClickListener {
                val wv = activeWebView
                if (wv != null && wv.canGoBack()) wv.goBack() else returnFromWeb()
            }
        }
        bar.addView(backBtn)

        // Centered Workezzy logo badge in every in-app page header
        val centerBox = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val logoPill = FrameLayout(this).apply {
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadius = dp(10).toFloat()
            }
            setPadding(dp(8), dp(4), dp(8), dp(4))
        }
        logoPill.addView(ImageView(this).apply {
            setImageResource(R.drawable.workezzy_logo)
            adjustViewBounds = true
            scaleType = ImageView.ScaleType.FIT_CENTER
            contentDescription = title
            layoutParams = FrameLayout.LayoutParams(dp(92), dp(22))
        })
        centerBox.addView(logoPill)
        bar.addView(centerBox)
        bar.addView(homeBtn)
        root.addView(bar)

        val progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            isIndeterminate = false
            max = 100
            progress = 10
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(3))
        }
        root.addView(progressBar)

        val webView = WebView(this).apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f)
            setBackgroundColor(Color.parseColor("#F8FAFC"))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = true
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            settings.setSupportMultipleWindows(false)
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            CookieManager.getInstance().setAcceptCookie(true)
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    progressBar.progress = newProgress
                    progressBar.visibility = if (newProgress >= 100) View.GONE else View.VISIBLE
                }

                override fun onShowFileChooser(
                    view: WebView?,
                    filePathCallback: ValueCallback<Array<Uri>>?,
                    fileChooserParams: FileChooserParams?
                ): Boolean {
                    fileUploadCallback?.onReceiveValue(null)
                    fileUploadCallback = filePathCallback
                    return runCatching {
                        val intent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                            type = "*/*"
                            addCategory(Intent.CATEGORY_OPENABLE)
                        }
                        startActivityForResult(intent, fileChooserRequestCode)
                        true
                    }.getOrElse {
                        fileUploadCallback = null
                        false
                    }
                }
            }

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val uri = request?.url ?: return true
                    val scheme = uri.scheme?.lowercase().orEmpty()
                    val host = uri.host?.lowercase().orEmpty()
                    if (scheme == "tel" || scheme == "mailto") {
                        runCatching { startActivity(Intent(Intent.ACTION_VIEW, uri)) }
                        return true
                    }
                    if (scheme != "https") return true
                    val allowedHost = host == "www.workezzy.co.in" ||
                        host == "workezzy.co.in" ||
                        host.endsWith(".razorpay.com")
                    if (!allowedHost) return true
                    val reqPath = uri.path.orEmpty()
                    if ((host == "www.workezzy.co.in" || host == "workezzy.co.in") && (reqPath.isEmpty() || reqPath == "/")) {
                        runOnUiThread {
                            destroyWebView()
                            renderLauncher()
                        }
                        return true
                    }
                    return false
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    // Hide duplicate web header/footer and remove excess top white padding inside the native app shell
                    view?.evaluateJavascript(
                        """
                        (function(){
                          if (document.getElementById('wz-native-shell-css')) return;
                          var s = document.createElement('style');
                          s.id = 'wz-native-shell-css';
                          s.textContent = [
                            'header.sticky, body footer { display: none !important; }',
                            'main { padding-top: 12px !important; padding-bottom: 24px !important; min-height: auto !important; }',
                            'main > section { margin-top: 0 !important; padding-top: 18px !important; padding-bottom: 18px !important; }',
                            'main a[href="/ai-chiefs"], a[href="/"] { display: none !important; }'
                          ].join('\n');
                          document.head.appendChild(s);
                        })();
                        """.trimIndent(),
                        null
                    )
                }
            }
        }
        activeWebView = webView
        root.addView(webView)
        setContentView(root)
        webView.loadUrl("https://www.workezzy.co.in$cleanPath")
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
        rightView: View? = null,
        onBack: (() -> Unit)? = null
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
            setOnClickListener { (onBack ?: { renderLauncher() }).invoke() }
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

        // Name-only elevated gradient cards with crisp left icon badge
        fun productCard(
            title: String,
            iconRes: Int,
            iconBgColor: String,
            startColor: String,
            endColor: String,
            strokeColor: String,
            action: () -> Unit
        ) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(18), dp(20), dp(18), dp(20))
                isClickable = true
                isFocusable = true
                contentDescription = title
                elevation = dp(6).toFloat()
                background = GradientDrawable(
                    GradientDrawable.Orientation.TL_BR,
                    intArrayOf(Color.parseColor(startColor), Color.parseColor(endColor))
                ).apply {
                    cornerRadius = dp(24).toFloat()
                    setStroke(dp(1), Color.parseColor(strokeColor))
                }
                setOnClickListener { action() }
            }

            val iconBadge = FrameLayout(this).apply {
                background = GradientDrawable().apply {
                    setColor(Color.parseColor(iconBgColor))
                    cornerRadius = dp(16).toFloat()
                }
                layoutParams = LinearLayout.LayoutParams(dp(46), dp(46)).apply {
                    rightMargin = dp(14)
                }
            }
            iconBadge.addView(ImageView(this).apply {
                setImageResource(iconRes)
                scaleType = ImageView.ScaleType.FIT_CENTER
                layoutParams = FrameLayout.LayoutParams(dp(24), dp(24), Gravity.CENTER)
            })
            row.addView(iconBadge)

            row.addView(TextView(this).apply {
                text = title
                textSize = 20f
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
                layoutParams = LinearLayout.LayoutParams(dp(36), dp(36))
            })

            val params = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            params.bottomMargin = dp(16)
            root.addView(row, params)
        }

        productCard("Cyber THaD", R.drawable.ic_cyber_shield, "#3310B981", "#06251D", "#065F46", "#8010B981") { renderCyberThad() }
        productCard("AI Boardroom", R.drawable.ic_ai_boardroom, "#33F59E0B", "#1E103C", "#5B21B6", "#80F59E0B") { renderAiBoardroom() }
        productCard("Hiring", R.drawable.ic_hiring, "#3338BDF8", "#0D1E45", "#1D4ED8", "#8038BDF8") { renderHiring() }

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
            ) { openInApp(workspacePath, name, "#2E1065", Screen.AI_BOARDROOM) }, lp)

            val cardLp = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(16) }
            content.addView(card, cardLp)
        }

        agentCard("AI CEO", "\u20B94,999/mo", "/ai-chiefs/login?workspace=ai-ceo", "#2E1065", "#4C1D95", "#66F59E0B")
        agentCard("AI Chief Sales Officer", "\u20B93,999/mo", "/ai-chiefs/login?workspace=ai-cso", "#2E1065", "#5B21B6", "#66C084FC")

        content.addView(makePillButton(
            "View Plans & Bundles",
            "#2B1459",
            "#66DDD6FE"
        ) { openInApp("/ai-chiefs", "AI Boardroom Plans", "#2E1065", Screen.AI_BOARDROOM) },
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(4) }
        )

        content.addView(TextView(this).apply {
            text = "All sign-in and workspace tools open securely inside this app."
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
            startColor: String,
            endColor: String,
            strokeColor: String,
            onTap: () -> Unit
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
                setOnClickListener { onTap() }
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

        roleCard("Candidate", "#0B2347", "#0284C7", "#8038BDF8") { renderCandidateJobs(autoFetch = true) }
        roleCard("HireSmart (Recruiter)", "#17123B", "#4F46E5", "#80818CF8") { renderHireSmart() }

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.parseColor("#0B1026"))
            addView(content)
        })
    }

    // -------------------------------------------------------------------------
    // SCREEN 5: NATIVE CANDIDATE JOB PORTAL (Live API — No Browser Dump!)
    // -------------------------------------------------------------------------
    private fun renderCandidateJobs(autoFetch: Boolean = false) {
        currentScreen = Screen.CANDIDATE_JOBS
        applyDarkSystemBars("#07152E")

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#07152E"))
            setPadding(dp(16), dp(16), dp(16), dp(28))
        }

        content.addView(makeAppBar("Find Jobs", "#0E2A54", null) { renderHiring() })

        val searchCard = makeCard("#0C2347", "#091B38", "#4D38BDF8", 18, 14, 14)
        val roleInput = EditText(this).apply {
            hint = "Job title or skill"
            setText(lastJobQuery)
            setHintTextColor(Color.parseColor("#64748B"))
            setTextColor(Color.WHITE)
            textSize = 14f
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#07152E"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#4D38BDF8"))
            }
        }
        val cityInput = EditText(this).apply {
            hint = "City (optional)"
            setText(lastJobCity)
            setHintTextColor(Color.parseColor("#64748B"))
            setTextColor(Color.WHITE)
            textSize = 14f
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#07152E"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#4D38BDF8"))
            }
        }
        searchCard.addView(roleInput)
        searchCard.addView(cityInput, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(8) })

        // Years of Experience filter dropdown
        val expLabels = arrayOf("Any Experience", "0 – 2 Years", "3 – 5 Years", "6 – 10 Years", "10+ Years")
        val expValues = arrayOf("all", "0-2", "3-5", "6-10", "10+")
        val expSpinner = Spinner(this).apply {
            adapter = object : ArrayAdapter<String>(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, expLabels) {
                override fun getView(position: Int, convertView: View?, parent: android.view.ViewGroup): View {
                    val v = super.getView(position, convertView, parent) as TextView
                    v.setTextColor(Color.WHITE)
                    v.textSize = 14f
                    v.setPadding(dp(12), dp(10), dp(12), dp(10))
                    return v
                }
            }
            val initialIdx = expValues.indexOf(lastJobExp).coerceAtLeast(0)
            setSelection(initialIdx)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#07152E"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#4D38BDF8"))
            }
            onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
                override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                    lastJobExp = expValues[position]
                }
                override fun onNothingSelected(parent: AdapterView<*>?) {}
            }
        }
        searchCard.addView(TextView(this).apply {
            text = "Years of Experience"
            textSize = 11.5f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.parseColor("#93C5FD"))
            setPadding(dp(2), dp(10), 0, dp(4))
        })
        searchCard.addView(expSpinner, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT))

        val statusText = TextView(this).apply {
            text = if (lastJobsList.isEmpty()) "Tap Search to load live openings." else "${lastJobsList.size} openings"
            textSize = 12f
            setTextColor(Color.parseColor("#93C5FD"))
            setPadding(dp(4), dp(8), dp(4), dp(6))
        }

        val listContainer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }

        fun paintJobs(jobs: List<JSONObject>, errorMsg: String? = null) {
            listContainer.removeAllViews()
            if (errorMsg != null) {
                statusText.text = errorMsg
                val empty = makeCard("#0C2347", "#091B38", "#33F87171", 16, 16, 18)
                empty.addView(TextView(this).apply {
                    text = errorMsg
                    textSize = 13f
                    setTextColor(Color.parseColor("#FCA5A5"))
                    gravity = Gravity.CENTER
                })
                listContainer.addView(empty)
                return
            }
            if (jobs.isEmpty()) {
                statusText.text = "0 active openings"
                val empty = makeCard("#0C2347", "#091B38", "#3338BDF8", 16, 16, 20)
                empty.addView(TextView(this).apply {
                    text = "No active job openings match your search right now."
                    textSize = 13.5f
                    setTextColor(Color.parseColor("#CBD5E1"))
                    gravity = Gravity.CENTER
                })
                listContainer.addView(empty)
                return
            }
            statusText.text = "Showing ${jobs.size} live openings"
            for (job in jobs) {
                val title = job.optString("title", "Role")
                val company = if (job.optBoolean("isConfidential", false)) "Confidential Employer" else job.optString("companyName", "Employer")
                val loc = job.optString("location", "India")
                val minExp = job.optInt("minExperienceYears", -1)
                val maxExp = job.optInt("maxExperienceYears", -1)
                val minSal = job.optDouble("minSalaryLPA", 0.0)
                val maxSal = job.optDouble("maxSalaryLPA", 0.0)

                val card = makeCard("#0E2A54", "#0A2143", "#4D38BDF8", 18, 16, 14)
                card.isClickable = true
                card.isFocusable = true
                card.setOnClickListener {
                    selectedJob = job
                    renderJobDetail(job)
                }
                card.addView(TextView(this).apply {
                    text = title
                    textSize = 16.5f
                    setTypeface(null, Typeface.BOLD)
                    setTextColor(Color.WHITE)
                })
                card.addView(TextView(this).apply {
                    text = "$company  •  $loc"
                    textSize = 12.5f
                    setTextColor(Color.parseColor("#93C5FD"))
                    setPadding(0, dp(3), 0, dp(4))
                })
                val meta = mutableListOf<String>()
                if (minExp >= 0) meta.add(if (maxExp > minExp) "$minExp–$maxExp yrs" else "$minExp+ yrs")
                if (minSal > 0 || maxSal > 0) meta.add("₹${minSal.toInt()}–${maxSal.toInt()} LPA")
                if (meta.isNotEmpty()) {
                    card.addView(TextView(this).apply {
                        text = meta.joinToString("  •  ")
                        textSize = 12f
                        setTextColor(Color.parseColor("#A7F3D0"))
                    })
                }
                val lp = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(12) }
                listContainer.addView(card, lp)
            }
        }

        fun fetchJobs() {
            val q = roleInput.text.toString().trim()
            val c = cityInput.text.toString().trim()
            lastJobQuery = q
            lastJobCity = c
            statusText.text = "Loading live jobs..."
            thread {
                val res = runCatching {
                    val params = mutableListOf("limit=20", "page=1")
                    if (q.isNotEmpty()) params.add("search=" + URLEncoder.encode(q, "UTF-8"))
                    if (c.isNotEmpty()) params.add("location=" + URLEncoder.encode(c, "UTF-8"))
                    when (lastJobExp) {
                        "0-2" -> { params.add("minExp=0"); params.add("maxExp=2") }
                        "3-5" -> { params.add("minExp=3"); params.add("maxExp=5") }
                        "6-10" -> { params.add("minExp=6"); params.add("maxExp=10") }
                        "10+" -> { params.add("minExp=10") }
                    }
                    val url = URL("https://workezy-backend.onrender.com/api/jobs/public?" + params.joinToString("&"))
                    val conn = (url.openConnection() as HttpURLConnection).apply {
                        requestMethod = "GET"
                        connectTimeout = 10000
                        readTimeout = 15000
                        setRequestProperty("Accept", "application/json")
                    }
                    val body = BufferedReader(InputStreamReader(conn.inputStream)).use { it.readText() }
                    val json = JSONObject(body)
                    val arr = json.optJSONArray("jobs")
                    val list = mutableListOf<JSONObject>()
                    if (arr != null) {
                        for (i in 0 until arr.length()) {
                            arr.optJSONObject(i)?.let { list.add(it) }
                        }
                    }
                    list
                }
                runOnUiThread {
                    res.onSuccess {
                        lastJobsList = it
                        paintJobs(it)
                    }.onFailure {
                        paintJobs(emptyList(), "Could not load jobs. Check your internet connection.")
                    }
                }
            }
        }

        searchCard.addView(
            makePillButton("Search Jobs", "#0284C7", null, "#FFFFFF") { fetchJobs() },
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(10) }
        )
        content.addView(searchCard, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(10) })
        content.addView(statusText)
        content.addView(listContainer)

        if (lastJobsList.isNotEmpty() && !autoFetch) {
            paintJobs(lastJobsList)
        } else {
            fetchJobs()
        }

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            fitsSystemWindows = true
            setBackgroundColor(Color.parseColor("#07152E"))
            addView(content)
        })
    }

    // -------------------------------------------------------------------------
    // SCREEN 6: NATIVE JOB DETAIL (In-App View)
    // -------------------------------------------------------------------------
    private fun renderJobDetail(job: JSONObject) {
        currentScreen = Screen.JOB_DETAIL
        applyDarkSystemBars("#07152E")

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#07152E"))
            setPadding(dp(16), dp(16), dp(16), dp(28))
        }

        content.addView(makeAppBar("Job Details", "#0E2A54", null) { renderCandidateJobs(autoFetch = false) })

        val card = makeCard("#0E2A54", "#0A2143", "#4D38BDF8", 20, 18, 18)
        card.addView(TextView(this).apply {
            text = job.optString("title", "Role")
            textSize = 20f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
        })
        val company = if (job.optBoolean("isConfidential", false)) "Confidential Employer" else job.optString("companyName", "Employer")
        card.addView(TextView(this).apply {
            text = "$company  •  ${job.optString("location", "India")}"
            textSize = 13.5f
            setTextColor(Color.parseColor("#93C5FD"))
            setPadding(0, dp(4), 0, dp(12))
        })
        card.addView(TextView(this).apply {
            text = job.optString("description", "No description provided.")
            textSize = 13.5f
            setTextColor(Color.parseColor("#E2E8F0"))
            setPadding(0, 0, 0, dp(14))
        })
        val jobId = job.optString("id", job.optString("_id", ""))
        card.addView(makePillButton("Sign in to Apply", "#10B981", null, "#051914") {
            val target = if (jobId.isNotEmpty()) "/candidate/login" else "/jobs"
            openInApp(target, "Candidate Sign-In", "#07152E", Screen.JOB_DETAIL)
        })
        content.addView(card)

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            fitsSystemWindows = true
            setBackgroundColor(Color.parseColor("#07152E"))
            addView(content)
        })
    }

    // -------------------------------------------------------------------------
    // SCREEN 7: NATIVE HIRESMART (RECRUITER)
    // -------------------------------------------------------------------------
    private fun renderHireSmart() {
        currentScreen = Screen.HIRESMART
        applyDarkSystemBars("#120D2D")

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#120D2D"))
            setPadding(dp(18), dp(16), dp(18), dp(28))
        }

        content.addView(makeAppBar("HireSmart", "#251B5E", null) { renderHiring() })

        val atsCard = makeCard("#1E154F", "#312E81", "#66818CF8", 22, 20, 20)
        atsCard.addView(TextView(this).apply {
            text = "HireSmart (Recruiter)"
            textSize = 20f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
        })
        atsCard.addView(TextView(this).apply {
            text = "Access Recruitment ATS, CV screening, pipeline, and Employee Work Portal."
            textSize = 13f
            setTextColor(Color.parseColor("#C7D2FE"))
            setPadding(0, dp(6), 0, dp(16))
        })
        atsCard.addView(makePillButton("Recruiter Sign-In", "#6366F1", null, "#FFFFFF") {
            openInApp("/agency/login", "HireSmart Recruiter", "#1E154F", Screen.HIRESMART)
        })
        content.addView(atsCard)

        content.addView(TextView(this).apply {
            text = "All sign-in, ATS, and employee portal tools open securely inside this app."
            textSize = 11.5f
            setTextColor(Color.parseColor("#94A3B8"))
            gravity = Gravity.CENTER
            setPadding(dp(8), dp(16), dp(8), 0)
        })

        setContentView(ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.parseColor("#120D2D"))
            addView(content)
        })
    }

    @Deprecated("Retain back navigation on supported Android versions")
    override fun onBackPressed() {
        when (currentScreen) {
            Screen.IN_APP_WEB -> {
                val wv = activeWebView
                if (wv != null && wv.canGoBack()) wv.goBack() else returnFromWeb()
            }
            Screen.JOB_DETAIL -> renderCandidateJobs(autoFetch = false)
            Screen.CANDIDATE_JOBS, Screen.HIRESMART -> renderHiring()
            Screen.CYBER_THAD, Screen.AI_BOARDROOM, Screen.HIRING -> renderLauncher()
            Screen.LAUNCHER -> super.onBackPressed()
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == vpnRequestCode && resultCode == RESULT_OK) {
            startForegroundService(Intent(this, CyberShieldVpnService::class.java))
        } else if (requestCode == fileChooserRequestCode) {
            val results = WebChromeClient.FileChooserParams.parseResult(resultCode, data)
            fileUploadCallback?.onReceiveValue(results)
            fileUploadCallback = null
        }
    }

    override fun onDestroy() {
        destroyWebView()
        tts?.shutdown()
        super.onDestroy()
    }
}

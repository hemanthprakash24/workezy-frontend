package co.workezzy.shield

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.security.MessageDigest

object RuleStore {
    private const val PREFS = "cybershield_rules"
    private const val KEY_DOMAINS = "blocked_domains"
    private const val KEY_IPS = "blocked_ips"
    private const val KEY_VERSION = "rule_version"
    private const val KEY_DIGEST = "rule_digest"
    private const val KEY_BLOCK_COUNT = "blocked_count"
    private const val KEY_TRUSTED_CONTACT = "trusted_contact"
    private const val KEY_TRUSTED_CONSENT = "trusted_consent"

    private val defaultBlockedDomains = setOf(
        "kyc-update-alert-verify.example",
        "sbi-kyc-blocked-urgent.example",
        "upi-refund-claim-portal.example",
        "kyc-scam.example",
        "fake-kyc-trap.example"
    )

    private val defaultBlockedIps = setOf(
        "198.51.100.99",
        "203.0.113.66"
    )

    private val knownScamNumbers = setOf(
        "+911400000001",
        "1400000001",
        "+911400000002"
    )

    private val legitimateServiceNumbers = setOf(
        "1930",
        "112"
    )

    fun computeBundleDigest(version: Int, domains: List<String>, ips: List<String>): String {
        val canonical = "$version|${domains.sorted().joinToString(",")}|${ips.sorted().joinToString(",")}"
        val bytes = MessageDigest.getInstance("SHA-256").digest(canonical.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    fun saveVerifiedRuleBundle(
        context: Context,
        version: Int,
        domains: List<String>,
        ips: List<String> = emptyList(),
        expectedSha256: String? = null
    ): Boolean {
        val normalizedDomains = domains.map { it.trim().lowercase() }.filter { it.isNotEmpty() }.distinct()
        val normalizedIps = ips.map { it.trim() }.filter { it.isNotEmpty() }.distinct()
        val computed = computeBundleDigest(version, normalizedDomains, normalizedIps)
        if (!expectedSha256.isNullOrBlank() && !expectedSha256.equals(computed, ignoreCase = true)) {
            return false // Reject tampered or unverified rule bundle
        }
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        prefs.edit()
            .putInt(KEY_VERSION, version)
            .putString(KEY_DOMAINS, JSONArray(normalizedDomains).toString())
            .putString(KEY_IPS, JSONArray(normalizedIps).toString())
            .putString(KEY_DIGEST, computed)
            .apply()
        return true
    }

    fun getRuleVersion(context: Context): Int =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt(KEY_VERSION, 1)

    fun getBlockedDomains(context: Context): Set<String> {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_DOMAINS, null) ?: return defaultBlockedDomains
        return runCatching {
            val arr = JSONArray(raw)
            buildSet {
                addAll(defaultBlockedDomains)
                for (i in 0 until arr.length()) {
                    arr.optString(i).trim().lowercase().takeIf { it.isNotEmpty() }?.let { add(it) }
                }
            }
        }.getOrDefault(defaultBlockedDomains)
    }

    fun getBlockedIps(context: Context): Set<String> {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_IPS, null) ?: return defaultBlockedIps
        return runCatching {
            val arr = JSONArray(raw)
            buildSet {
                addAll(defaultBlockedIps)
                for (i in 0 until arr.length()) {
                    arr.optString(i).trim().takeIf { it.isNotEmpty() }?.let { add(it) }
                }
            }
        }.getOrDefault(defaultBlockedIps)
    }

    fun isDomainBlocked(context: Context, domain: String): Boolean {
        val clean = domain.trim().lowercase().trimEnd('.')
        return getBlockedDomains(context).any { b -> clean == b || clean.endsWith(".$b") }
    }

    fun isIpBlocked(context: Context, ip: String): Boolean =
        getBlockedIps(context).contains(ip.trim())

    fun incrementBlockedCount(context: Context): Int {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val next = prefs.getInt(KEY_BLOCK_COUNT, 0) + 1
        prefs.edit().putInt(KEY_BLOCK_COUNT, next).apply()
        return next
    }

    fun getBlockedCount(context: Context): Int =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt(KEY_BLOCK_COUNT, 0)

    fun setTrustedContact(context: Context, phone: String, consented: Boolean) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString(KEY_TRUSTED_CONTACT, phone.trim())
            .putBoolean(KEY_TRUSTED_CONSENT, consented)
            .apply()
    }

    fun getTrustedContact(context: Context): Pair<String, Boolean> {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        return (prefs.getString(KEY_TRUSTED_CONTACT, "") ?: "") to prefs.getBoolean(KEY_TRUSTED_CONSENT, false)
    }

    enum class CallerVerdict { KNOWN_SCAM, LEGITIMATE, UNKNOWN }

    fun classifyCaller(context: Context, number: String): CallerVerdict {
        val digits = number.filter { it.isDigit() || it == '+' }
        if (knownScamNumbers.contains(digits)) return CallerVerdict.KNOWN_SCAM
        val (trusted, consented) = getTrustedContact(context)
        if (legitimateServiceNumbers.contains(digits) || (consented && trusted.isNotBlank() && digits == trusted.filter { it.isDigit() || it == '+' })) {
            return CallerVerdict.LEGITIMATE
        }
        return CallerVerdict.UNKNOWN
    }

    fun analyzeMessageLocally(text: String): JSONObject {
        val lower = text.lowercase()
        val findings = mutableListOf<String>()
        if (Regex("(kyc|aadhaar|pan|account).{0,30}(block|suspend|expire|update)").containsMatchIn(lower)) {
            findings.add("Urgent KYC/account suspension lure detected")
        }
        if (Regex("(digital arrest|cbi|ncb|customs parcel|trai disconnect|supreme court video)").containsMatchIn(lower)) {
            findings.add("Digital arrest / impersonation extortion pattern detected")
        }
        if (Regex("(won|winner|lottery|prize|lucky draw).{0,35}(claim|fee|tax|upi)").containsMatchIn(lower)) {
            findings.add("Prize or lottery advance-fee scam indicator detected")
        }
        if (lower.contains("upi://pay") && Regex("(refund|cashback|prize|receive)").containsMatchIn(lower)) {
            findings.add("QR/UPI pay intent disguised as refund or prize")
        }
        if (Regex("(anydesk|teamviewer|quicksupport|rustdesk)").containsMatchIn(lower)) {
            findings.add("Remote screen-sharing app coercion indicator")
        }
        if (Regex("https?://\\d+\\.\\d+\\.\\d+\\.\\d+|\\.(apk|exe|bat|scr)\\b").containsMatchIn(lower)) {
            findings.add("Malicious IP-literal link or executable/APK download detected")
        }
        if (Regex("கேஒய்சி|வங்கி கணக்கு முடக்க|உடனடியாக|பணம் பெற|டிஜிட்டல் கைது|பரிசு").containsMatchIn(text)) {
            findings.add("Tamil scam/urgency indicator detected")
        }
        return JSONObject().apply {
            put("riskScore", (findings.size * 35).coerceAtMost(100))
            put("findings", JSONArray(findings))
            put("tamilAdvice", "சந்தேகத்திற்குரிய இணைப்பு அல்லது QR குறியீட்டைத் தொடாதீர்கள். உடனே 1930-ஐ அழைக்கவும்.")
        }
    }
}

package co.workezzy.shield

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

object RuleStore {
    private const val PREFS = "cybershield_rules"
    private const val KEY_DOMAINS = "blocked_domains"
    private const val KEY_VERSION = "rule_version"
    private const val KEY_BLOCK_COUNT = "blocked_count"

    private val defaultBlockedDomains = setOf(
        "kyc-update-alert-verify.example",
        "sbi-kyc-blocked-urgent.example",
        "upi-refund-claim-portal.example",
        "kyc-scam.example"
    )

    private val knownScamNumbers = setOf(
        "+911400000001",
        "1400000001"
    )

    fun saveRuleBundle(context: Context, version: Int, domains: List<String>) {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val normalized = domains.map { it.trim().lowercase() }.filter { it.isNotEmpty() }.toSet()
        prefs.edit()
            .putInt(KEY_VERSION, version)
            .putString(KEY_DOMAINS, JSONArray(normalized.toList()).toString())
            .apply()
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

    fun isDomainBlocked(context: Context, domain: String): Boolean {
        val clean = domain.trim().lowercase().trimEnd('.')
        val blocked = getBlockedDomains(context)
        return blocked.any { b -> clean == b || clean.endsWith(".$b") }
    }

    fun incrementBlockedCount(context: Context): Int {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val next = prefs.getInt(KEY_BLOCK_COUNT, 0) + 1
        prefs.edit().putInt(KEY_BLOCK_COUNT, next).apply()
        return next
    }

    fun getBlockedCount(context: Context): Int =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt(KEY_BLOCK_COUNT, 0)

    fun isKnownScamNumber(number: String): Boolean {
        val digits = number.filter { it.isDigit() || it == '+' }
        return knownScamNumbers.contains(digits)
    }

    fun analyzeMessageLocally(text: String): JSONObject {
        val lower = text.lowercase()
        val findings = mutableListOf<String>()
        if (Regex("(kyc|aadhaar|pan|account).{0,30}(block|suspend|expire|update)").containsMatchIn(lower)) {
            findings.add("Urgent KYC/account suspension lure detected")
        }
        if (lower.contains("upi://pay") && Regex("(refund|cashback|prize|receive)").containsMatchIn(lower)) {
            findings.add("QR/UPI pay intent disguised as refund or prize")
        }
        if (Regex("(anydesk|teamviewer|quicksupport|rustdesk)").containsMatchIn(lower)) {
            findings.add("Remote screen-sharing app coercion indicator")
        }
        if (Regex("\\.(apk|exe|bat|scr)\\b").containsMatchIn(lower)) {
            findings.add("Suspicious executable or APK link detected")
        }
        if (Regex("கேஒய்சி|வங்கி கணக்கு முடக்க|உடனடியாக|பணம் பெற").containsMatchIn(text)) {
            findings.add("Tamil scam/urgency indicator detected")
        }
        return JSONObject().apply {
            put("riskScore", (findings.size * 35).coerceAtMost(100))
            put("findings", JSONArray(findings))
            put("tamilAdvice", "சந்தேகத்திற்குரிய இணைப்பு அல்லது QR குறியீட்டைத் தொடாதீர்கள். உடனே 1930-ஐ அழைக்கவும்.")
        }
    }
}

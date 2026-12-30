package co.workezzy.shield

import android.content.Context
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant

object CyberShieldApi {
    private fun ensureHttps(baseUrl: String): String {
        val trimmed = baseUrl.trim().trimEnd('/')
        require(trimmed.startsWith("https://")) { "Only HTTPS API endpoints are permitted." }
        return trimmed
    }

    private fun request(
        method: String,
        urlString: String,
        token: String? = null,
        body: JSONObject? = null
    ): Pair<Int, JSONObject> {
        val url = URL(urlString)
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = method
            instanceFollowRedirects = false
            connectTimeout = 10000
            readTimeout = 15000
            setRequestProperty("Accept", "application/json")
            if (!token.isNullOrBlank()) setRequestProperty("Authorization", "Bearer $token")
            if (body != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
            }
        }
        if (body != null) {
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(body.toString()) }
        }
        val code = conn.responseCode
        val stream = if (code in 200..299) conn.inputStream else conn.errorStream
        val text = if (stream != null) BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use { it.readText() } else "{}"
        val json = runCatching { JSONObject(text) }.getOrElse { JSONObject().put("raw", text) }
        return code to json
    }

    private const val customerApi = "https://workezy-backend.onrender.com/api/cybershield/customer"

    fun pairCustomerDevice(code: String): Pair<Int, JSONObject> {
        require(code.matches(Regex("^[A-Za-z0-9_-]{43}$"))) { "Invalid pairing code" }
        return request("POST", "$customerApi/device-activation", null, JSONObject().apply {
            put("pairingCode", code)
            put("platform", "android")
            put("consent", true)
        })
    }
    fun checkCustomerDevice(deviceId: String, credential: String): Pair<Int, JSONObject> {
        java.util.UUID.fromString(deviceId)
        require(credential.matches(Regex("^[A-Za-z0-9_-]{43}$")))
        return request("POST", "$customerApi/devices/$deviceId/heartbeat", credential, JSONObject())
    }

    fun login(baseUrl: String, email: String, password: String): Pair<Int, JSONObject> {
        val base = ensureHttps(baseUrl)
        return request("POST", "$base/api/auth/login", null, JSONObject().apply {
            put("email", email.trim())
            put("password", password)
        })
    }

    fun fetchOverview(baseUrl: String, token: String): Pair<Int, JSONObject> {
        val base = ensureHttps(baseUrl)
        return request("GET", "$base/api/cybershield/overview", token, null)
    }

    fun enrollDevice(baseUrl: String, token: String, label: String): Pair<Int, JSONObject> {
        val base = ensureHttps(baseUrl)
        return request("POST", "$base/api/cybershield/devices", token, JSONObject().apply {
            put("consent", true)
            put("label", label.trim().ifEmpty { "Android Device" })
            put("kind", "mobile")
        })
    }

    fun syncRuleBundle(baseUrl: String, token: String): Pair<Int, JSONObject> {
        val base = ensureHttps(baseUrl)
        return request("GET", "$base/api/cybershield/rules/bundle", token, null)
    }

    fun syncAndVerifyRuleBundle(
        context: Context,
        baseUrl: String,
        token: String,
        publicKeyBase64: String
    ): Pair<Int, Boolean> {
        val (code, rbJson) = syncRuleBundle(baseUrl, token)
        if (code !in 200..299) return code to false
        val domainsArr = rbJson.optJSONArray("activeDomains")
        val domains = List(domainsArr?.length() ?: 0) { i -> domainsArr!!.optString(i) }
        val ipsArr = rbJson.optJSONArray("blockedIps")
        val ips = List(ipsArr?.length() ?: 0) { i -> ipsArr!!.optString(i) }
        val ok = RuleStore.verifyAndSaveSignedRuleBundle(
            context = context,
            version = rbJson.optInt("version", 0),
            expiresAt = rbJson.optString("expiresAt", ""),
            domains = domains,
            ips = ips,
            expectedSha256 = rbJson.optString("digestSha256", "").ifBlank { null },
            signatureBase64 = rbJson.optString("signature", ""),
            publicKeyBase64 = publicKeyBase64
        )
        return code to ok
    }

    fun sendHeartbeat(
        baseUrl: String,
        token: String,
        deviceId: String,
        posture: JSONObject,
        ruleVersion: Int
    ): Pair<Int, JSONObject> {
        val base = ensureHttps(baseUrl)
        return request("POST", "$base/api/cybershield/devices/$deviceId/heartbeat", token, JSONObject().apply {
            put("posture", posture)
            put("ruleVersion", ruleVersion)
            put("timestamp", Instant.now().toString())
        })
    }

    fun analyzeText(baseUrl: String, token: String, deviceId: String, text: String, qrPayload: String? = null): Pair<Int, JSONObject> {
        val base = ensureHttps(baseUrl)
        val input = JSONObject().apply {
            put("text", text)
            if (!qrPayload.isNullOrBlank()) put("qrPayload", qrPayload)
        }
        return request("POST", "$base/api/cybershield/analyze", token, JSONObject().apply {
            put("engine", 1)
            put("deviceId", deviceId)
            put("input", input)
        })
    }

    fun triggerSos(baseUrl: String, token: String, summary: String): Pair<Int, JSONObject> {
        val base = ensureHttps(baseUrl)
        return request("POST", "$base/api/cybershield/sos", token, JSONObject().apply {
            put("incidentType", "scam")
            put("summary", summary.take(400))
        })
    }
}

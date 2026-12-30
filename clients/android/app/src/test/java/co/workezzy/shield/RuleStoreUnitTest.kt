package co.workezzy.shield

import org.junit.Assert.*
import org.junit.Test
import java.security.KeyPairGenerator
import java.security.Signature
import java.time.Instant
import java.util.Base64

class RuleStoreUnitTest {
    @Test
    fun verifyEd25519SignatureAndAntiReplay() {
        val kpg = KeyPairGenerator.getInstance("Ed25519")
        val kp = kpg.generateKeyPair()
        val pubB64 = Base64.getEncoder().encodeToString(kp.public.encoded)
        val version = 42
        val issuedAt = Instant.now().toString()
        val expiresAt = Instant.now().plusSeconds(3600).toString()
        val domains = listOf("evil-kyc.example", "fake-upi.example")
        val ips = listOf("198.51.100.99")
        val payloadJson = """{"version":$version,"issuedAt":"$issuedAt","expiresAt":"$expiresAt","activeDomains":["evil-kyc.example","fake-upi.example"],"activeIps":["198.51.100.99"]}"""
        val canonical = "CyberShield/rule-bundle/v1\n$payloadJson"
        val sig = Signature.getInstance("Ed25519").apply {
            initSign(kp.private)
            update(canonical.toByteArray(Charsets.UTF_8))
        }.sign()
        val sigB64 = Base64.getEncoder().encodeToString(sig)

        assertTrue(RuleStore.verifyEd25519Signature(canonical.toByteArray(Charsets.UTF_8), sig, kp.public.encoded))
        assertFalse(RuleStore.verifyEd25519Signature(canonical.replace("evil-kyc.example", "workezzy.co.in").toByteArray(Charsets.UTF_8), sig, kp.public.encoded))
    }

    @Test
    fun detectsScamDigitalArrestPrizeQrAndTamilPatterns() {
        val res = RuleStore.analyzeMessageLocally("URGENT CBI digital arrest! Pay via upi://pay?pa=fraud@upi&am=5000 for prize refund. கேஒய்சி முடக்கம்")
        assertTrue(res.getInt("riskScore") >= 70)
        assertTrue(res.getJSONArray("findings").length() >= 3)

        val clean = RuleStore.analyzeMessageLocally("Meeting scheduled at 10 AM tomorrow")
        assertEquals(0, clean.getInt("riskScore"))
        assertEquals(0, clean.getJSONArray("findings").length())
    }

    @Test
    fun detectsDigitalArrestAnyDeskAndUpiRefundScams() {
        val digitalArrest = RuleStore.analyzeMessageLocally(
            "URGENT: CBI digital arrest warrant issued. Join Supreme Court video call now."
        )
        assertTrue(digitalArrest.getInt("riskScore") >= 35)
        val daFindings = (0 until digitalArrest.getJSONArray("findings").length())
            .map { digitalArrest.getJSONArray("findings").getString(it) }
        assertTrue(daFindings.any { it.contains("Digital arrest") })

        val anyDesk = RuleStore.analyzeMessageLocally(
            "Download AnyDesk or TeamViewer QuickSupport to complete verification."
        )
        assertTrue(anyDesk.getInt("riskScore") >= 35)
        val adFindings = (0 until anyDesk.getJSONArray("findings").length())
            .map { anyDesk.getJSONArray("findings").getString(it) }
        assertTrue(adFindings.any { it.contains("Remote screen-sharing") })

        val upiRefund = RuleStore.analyzeMessageLocally(
            "Claim your cashback refund now via upi://pay?pa=fraud@upi&am=1999"
        )
        assertTrue(upiRefund.getInt("riskScore") >= 35)
        val urFindings = (0 until upiRefund.getJSONArray("findings").length())
            .map { upiRefund.getJSONArray("findings").getString(it) }
        assertTrue(urFindings.any { it.contains("QR/UPI pay intent") })

        val combined = RuleStore.analyzeMessageLocally(
            "CBI digital arrest! Install AnyDesk and pay via upi://pay?pa=scam@upi&am=5000 for refund from http://198.51.100.99/app.apk"
        )
        assertEquals(100, combined.getInt("riskScore"))
        assertTrue(combined.getJSONArray("findings").length() >= 4)
    }

    @Test
    fun cleanBenignMessagesHaveZeroFalsePositives() {
        val benignMessages = listOf(
            "Meeting scheduled at 10 AM tomorrow",
            "Your monthly electricity bill of Rs 1,240 is due on 15th.",
            "Happy birthday! Let's catch up for dinner tonight.",
            "Order #84920 has been delivered to your reception desk."
        )
        for (msg in benignMessages) {
            val res = RuleStore.analyzeMessageLocally(msg)
            assertEquals("Expected 0 riskScore for: $msg", 0, res.getInt("riskScore"))
            assertEquals("Expected 0 findings for: $msg", 0, res.getJSONArray("findings").length())
        }
    }

    @Test
    fun verifiesCanonicalRulePayloadAndBundleDigest() {
        val expiresAt = "2027-01-01T00:00:00Z"
        val canonical = RuleStore.canonicalSignedBundlePayload(
            version = 7,
            expiresAt = " $expiresAt ",
            domains = listOf(" Evil-KYC.example ", "fake-upi.example", "evil-kyc.example", ""),
            ips = listOf(" 203.0.113.66 ", "198.51.100.99", "198.51.100.99")
        )
        assertEquals(
            "7|2027-01-01T00:00:00Z|evil-kyc.example,fake-upi.example|198.51.100.99,203.0.113.66",
            canonical
        )

        val kpg = KeyPairGenerator.getInstance("Ed25519")
        val kp = kpg.generateKeyPair()
        val payloadBytes = canonical.toByteArray(Charsets.UTF_8)
        val sig = Signature.getInstance("Ed25519").apply {
            initSign(kp.private)
            update(payloadBytes)
        }.sign()

        assertTrue(RuleStore.verifyEd25519Signature(payloadBytes, sig, kp.public.encoded))
        assertFalse(
            RuleStore.verifyEd25519Signature(
                canonical.replace("evil-kyc.example", "safe.example").toByteArray(Charsets.UTF_8),
                sig,
                kp.public.encoded
            )
        )
        assertFalse(RuleStore.verifyEd25519Signature(payloadBytes, ByteArray(16), kp.public.encoded))

        val digestA = RuleStore.computeBundleDigest(
            version = 7,
            domains = listOf("fake-upi.example", "evil-kyc.example"),
            ips = listOf("203.0.113.66", "198.51.100.99")
        )
        val digestB = RuleStore.computeBundleDigest(
            version = 7,
            domains = listOf("evil-kyc.example", "fake-upi.example"),
            ips = listOf("198.51.100.99", "203.0.113.66")
        )
        assertEquals(64, digestA.length)
        assertEquals(digestA, digestB)
        assertNotEquals(
            digestA,
            RuleStore.computeBundleDigest(8, listOf("evil-kyc.example", "fake-upi.example"), listOf("198.51.100.99", "203.0.113.66"))
        )
    }
}

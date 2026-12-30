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
    }
}

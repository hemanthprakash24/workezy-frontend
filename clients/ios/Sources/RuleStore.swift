//
// RuleStore.swift
// Workezzy CyberShield (iOS)
//
// Build/Runtime Requirement:
// Uses Apple CryptoKit (Curve25519.Signing + SHA256). Requires Apple hardware (macOS)
// with Xcode 15+ and iOS 16.0+ SDK to compile, sign, and run.
//

import CryptoKit
import Foundation

public enum RuleVerificationResult: Equatable {
    case verified(version: Int, digestSha256: String)
    case rejected(reason: String)
}

public final class RuleStore {
    private enum Keys {
        static let domains = "cybershield_blocked_domains"
        static let ips = "cybershield_blocked_ips"
        static let version = "cybershield_rule_version"
        static let digest = "cybershield_rule_digest"
    }

    private let defaults: UserDefaults

    public static let defaultBlockedDomains: Set<String> = [
        "kyc-update-alert-verify.example",
        "sbi-kyc-blocked-urgent.example",
        "upi-refund-claim-portal.example",
        "kyc-scam.example",
        "fake-kyc-trap.example"
    ]

    public static let defaultBlockedIps: Set<String> = [
        "198.51.100.99",
        "203.0.113.66"
    ]

    public init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
    }

    public var currentVersion: Int {
        defaults.integer(forKey: Keys.version)
    }

    public var blockedDomains: Set<String> {
        let saved = defaults.stringArray(forKey: Keys.domains) ?? []
        return Self.defaultBlockedDomains.union(saved.map { $0.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() }.filter { !$0.isEmpty })
    }

    public var blockedIps: Set<String> {
        let saved = defaults.stringArray(forKey: Keys.ips) ?? []
        return Self.defaultBlockedIps.union(saved.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty })
    }

    public static func canonicalBundlePayload(
        version: Int,
        expiresAt: String,
        domains: [String],
        ips: [String]
    ) -> String {
        let normDomains = Array(Set(domains.map { $0.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() }.filter { !$0.isEmpty })).sorted()
        let normIps = Array(Set(ips.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty })).sorted()
        let cleanExpiry = expiresAt.trimmingCharacters(in: .whitespacesAndNewlines)
        return "\(version)|\(cleanExpiry)|\(normDomains.joined(separator: ","))|\(normIps.joined(separator: ","))"
    }

    public static func computeSha256Hex(_ payload: String) -> String {
        let digest = SHA256.hash(data: Data(payload.utf8))
        return digest.map { String(format: "%02x", $0) }.joined()
    }

    private static func parseIsoDate(_ raw: String) -> Date? {
        let f1 = ISO8601DateFormatter()
        f1.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let d = f1.date(from: raw) { return d }
        let f2 = ISO8601DateFormatter()
        f2.formatOptions = [.withInternetDateTime]
        return f2.date(from: raw)
    }

    private static func extractRawEd25519Key(_ keyData: Data) -> Data? {
        if keyData.count == 32 { return keyData }
        // Strip 12-byte X.509 SPKI ASN.1 header if present (44 bytes total)
        if keyData.count == 44 { return keyData.subdata(in: 12..<44) }
        return nil
    }

    public func verifyAndSaveRuleBundle(
        _ bundle: SignedRuleBundlePayload,
        publicKeyBase64: String,
        now: Date = Date()
    ) -> RuleVerificationResult {
        guard bundle.version >= 1, bundle.version > currentVersion else {
            return .rejected(reason: "replayed_or_invalid_version")
        }

        let cleanExpiry = bundle.expiresAt.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let expiryDate = Self.parseIsoDate(cleanExpiry), expiryDate > now else {
            return .rejected(reason: "expired_or_invalid_expiry")
        }

        let payload = Self.canonicalBundlePayload(
            version: bundle.version,
            expiresAt: cleanExpiry,
            domains: bundle.activeDomains,
            ips: bundle.blockedIps ?? []
        )
        let computedSha256 = Self.computeSha256Hex(payload)

        if let expectedSha = bundle.digestSha256?.trimmingCharacters(in: .whitespacesAndNewlines),
           !expectedSha.isEmpty,
           expectedSha.caseInsensitiveCompare(computedSha256) != .orderedSame {
            return .rejected(reason: "digest_mismatch")
        }

        guard let sigB64 = bundle.signature?.trimmingCharacters(in: .whitespacesAndNewlines),
              let sigData = Data(base64Encoded: sigB64),
              sigData.count == 64,
              let keyData = Data(base64Encoded: publicKeyBase64.trimmingCharacters(in: .whitespacesAndNewlines)),
              let rawKey = Self.extractRawEd25519Key(keyData) else {
            return .rejected(reason: "invalid_signature_or_key")
        }

        do {
            let pubKey = try Curve25519.Signing.PublicKey(rawRepresentation: rawKey)
            guard pubKey.isValidSignature(sigData, for: Data(payload.utf8)) else {
                return .rejected(reason: "invalid_signature")
            }
        } catch {
            return .rejected(reason: "invalid_signature")
        }

        let normDomains = Array(Set(bundle.activeDomains.map { $0.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() }.filter { !$0.isEmpty })).sorted()
        let normIps = Array(Set((bundle.blockedIps ?? []).map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty })).sorted()

        defaults.set(bundle.version, forKey: Keys.version)
        defaults.set(normDomains, forKey: Keys.domains)
        defaults.set(normIps, forKey: Keys.ips)
        defaults.set(computedSha256, forKey: Keys.digest)

        return .verified(version: bundle.version, digestSha256: computedSha256)
    }

    public func isDomainBlocked(_ domain: String) -> Bool {
        let clean = domain.trimmingCharacters(in: .whitespacesAndNewlines).lowercased().trimmingCharacters(in: CharacterSet(charactersIn: "."))
        return blockedDomains.contains { clean == $0 || clean.hasSuffix(".\($0)") }
    }
}

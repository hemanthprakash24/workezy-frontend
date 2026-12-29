//
// CyberShieldApi.swift
// Workezzy CyberShield (iOS)
//
// Build/Runtime Requirement:
// Compiling, signing, and running this Swift client requires Apple hardware (macOS)
// with Xcode 15+ and the iOS 16.0+ SDK (see clients/ios/project.yml).
//

import Foundation

public enum CyberShieldApiError: Error, LocalizedError {
    case insecureEndpoint
    case invalidResponse
    case httpError(statusCode: Int, body: String)

    public var errorDescription: String? {
        switch self {
        case .insecureEndpoint:
            return "Only HTTPS API endpoints are permitted."
        case .invalidResponse:
            return "Invalid HTTP response from CyberShield API."
        case let .httpError(statusCode, body):
            return "CyberShield API returned HTTP \(statusCode): \(body)"
        }
    }
}

public struct SignedRuleBundlePayload: Decodable {
    public let version: Int
    public let expiresAt: String
    public let activeDomains: [String]
    public let blockedIps: [String]?
    public let digestSha256: String?
    public let signature: String?
}

public actor CyberShieldApi {
    private let session: URLSession

    public init(session: URLSession = .shared) {
        self.session = session
    }

    private func ensureHttps(_ baseUrl: String) throws -> URL {
        let trimmed = baseUrl.trimmingCharacters(in: .whitespacesAndNewlines)
            .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        guard let url = URL(string: trimmed), url.scheme?.lowercased() == "https" else {
            throw CyberShieldApiError.insecureEndpoint
        }
        return url
    }

    private func request(
        method: String,
        url: URL,
        token: String? = nil,
        body: [String: Any]? = nil
    ) async throws -> (Int, Data) {
        var req = URLRequest(url: url, timeoutInterval: 15)
        req.httpMethod = method
        req.setValue("application/json", forHTTPHeaderField: "Accept")
        if let token, !token.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            req.setValue("Bearer \(token.trimmingCharacters(in: .whitespacesAndNewlines))", forHTTPHeaderField: "Authorization")
        }
        if let body {
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            req.httpBody = try JSONSerialization.data(withJSONObject: body, options: [])
        }
        let (data, response) = try await session.data(for: req)
        guard let http = response as? HTTPURLResponse else {
            throw CyberShieldApiError.invalidResponse
        }
        if !(200...299).contains(http.statusCode) {
            let text = String(data: data, encoding: .utf8) ?? ""
            throw CyberShieldApiError.httpError(statusCode: http.statusCode, body: text)
        }
        return (http.statusCode, data)
    }

    public func login(baseUrl: String, email: String, password: String) async throws -> [String: Any] {
        let base = try ensureHttps(baseUrl)
        let (_, data) = try await request(
            method: "POST",
            url: base.appendingPathComponent("api/auth/login"),
            body: ["email": email.trimmingCharacters(in: .whitespacesAndNewlines), "password": password]
        )
        return (try JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
    }

    public func fetchOverview(baseUrl: String, token: String) async throws -> [String: Any] {
        let base = try ensureHttps(baseUrl)
        let (_, data) = try await request(
            method: "GET",
            url: base.appendingPathComponent("api/cybershield/overview"),
            token: token
        )
        return (try JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
    }

    public func enrollDevice(baseUrl: String, token: String, label: String) async throws -> [String: Any] {
        let base = try ensureHttps(baseUrl)
        let cleanLabel = label.trimmingCharacters(in: .whitespacesAndNewlines)
        let (_, data) = try await request(
            method: "POST",
            url: base.appendingPathComponent("api/cybershield/devices"),
            token: token,
            body: [
                "consent": true,
                "label": cleanLabel.isEmpty ? "iOS Device" : cleanLabel,
                "kind": "mobile",
                "platform": "ios"
            ]
        )
        return (try JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
    }

    public func sendHeartbeat(
        baseUrl: String,
        token: String,
        deviceId: String,
        locked: Bool?,
        ruleVersion: Int
    ) async throws -> [String: Any] {
        let base = try ensureHttps(baseUrl)
        var posture: [String: Any] = [:]
        if let locked { posture["locked"] = locked }
        let (_, data) = try await request(
            method: "POST",
            url: base.appendingPathComponent("api/cybershield/devices/\(deviceId)/heartbeat"),
            token: token,
            body: [
                "posture": posture,
                "ruleVersion": ruleVersion,
                "timestamp": ISO8601DateFormatter().string(from: Date())
            ]
        )
        return (try JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
    }

    public func syncRuleBundle(baseUrl: String, token: String) async throws -> SignedRuleBundlePayload {
        let base = try ensureHttps(baseUrl)
        let (_, data) = try await request(
            method: "GET",
            url: base.appendingPathComponent("api/cybershield/rules/bundle"),
            token: token
        )
        return try JSONDecoder().decode(SignedRuleBundlePayload.self, from: data)
    }

    public func analyzeText(
        baseUrl: String,
        token: String,
        deviceId: String,
        text: String,
        qrPayload: String? = nil
    ) async throws -> [String: Any] {
        let base = try ensureHttps(baseUrl)
        var input: [String: Any] = ["text": text]
        if let qrPayload, !qrPayload.isEmpty { input["qrPayload"] = qrPayload }
        let (_, data) = try await request(
            method: "POST",
            url: base.appendingPathComponent("api/cybershield/analyze"),
            token: token,
            body: [
                "engine": 1,
                "deviceId": deviceId,
                "input": input
            ]
        )
        return (try JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
    }

    public func triggerSos(baseUrl: String, token: String, summary: String) async throws -> [String: Any] {
        let base = try ensureHttps(baseUrl)
        let (_, data) = try await request(
            method: "POST",
            url: base.appendingPathComponent("api/cybershield/sos"),
            token: token,
            body: [
                "incidentType": "scam",
                "summary": String(summary.prefix(400))
            ]
        )
        return (try JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
    }
}

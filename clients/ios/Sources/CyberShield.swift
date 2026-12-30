import SwiftUI
import LocalAuthentication

@main
struct CyberShield: App {
    var body: some Scene { WindowGroup { CompanionView() } }
}

struct CompanionView: View {
    @Environment(\.scenePhase) var phase
    @State private var settings = ""
    @State private var sharedText = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("Screen lock") {
                    Text("Read whether owner authentication is available. Your passcode and biometric data stay private.")
                    Button("Read settings") {
                        let context = LAContext()
                        var error: NSError?
                        if context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) {
                            settings = "locked=1"
                        } else if error?.domain == LAError.errorDomain && error?.code == LAError.passcodeNotSet.rawValue {
                            settings = "locked=0"
                        } else {
                            settings = "Status unavailable"
                        }
                    }
                    if !settings.isEmpty { Text(settings).textSelection(.enabled) }
                }
                Section("Review suspicious text locally") {
                    Text("Paste a message yourself. Remove verification codes, passwords, personal details and other sensitive information.")
                    TextEditor(text: $sharedText)
                        .frame(minHeight: 100)
                        .autocorrectionDisabled()
                    Text("\(sharedText.utf16.count) / 4096")
                    Button("Clear", role: .destructive) { sharedText = "" }
                }
                Section("Send only what you choose") {
                    Text("Copy the settings code or reviewed text. Clipboard data may sync across devices. Text in this app clears when you leave.")
                    Text("Open Workezzy → Add-ons → CyberShield → Devices. Choose your enrolled phone and paste to request a paid check. This app does not scan other apps.")
                }
            }
            .navigationTitle("CyberShield")
        }
        .onChange(of: phase) { p in
            if p != .active { sharedText = ""; settings = "" }
        }
    }
}

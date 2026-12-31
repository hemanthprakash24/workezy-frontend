import SwiftUI
import LocalAuthentication

@main
struct CyberShield: App {
    var body: some Scene { WindowGroup { ProductLauncherView() } }
}

struct ProductLauncherView: View {
    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 16) {
                Text("Workezzy").font(.largeTitle.bold())
                Text("Choose your product").foregroundStyle(.secondary)
                NavigationLink { CompanionView() } label: {
                    tile("Cyber THaD", "Digital safety and device connection", Color.green)
                }
                Link(destination: URL(string: "https://www.workezzy.co.in/ai-chiefs")!) {
                    tile("AI Boardroom", "AI CEO and AI Chief Sales Officer", Color.purple)
                }
                Link(destination: URL(string: "https://www.workezzy.co.in/hiring")!) {
                    tile("Hiring", "Candidate jobs and HireSmart recruiter workspace", Color.blue)
                }
                Spacer()
            }
            .padding()
        }
    }
    private func tile(_ title: String, _ detail: String, _ color: Color) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title).font(.title2.bold())
            Text(detail).font(.subheadline)
        }
        .foregroundStyle(.white)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(20)
        .background(color.opacity(0.9))
        .clipShape(RoundedRectangle(cornerRadius: 18))
    }
}

struct CompanionView: View {
    @Environment(\.scenePhase) var phase
    @State private var settings = ""
    @State private var sharedText = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("Cyber THaD account") {
                    Link("Review plans / sign in", destination: URL(string: "https://www.workezzy.co.in/cybershield")!)
                }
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
            .navigationTitle("Cyber THaD")
        }
        .onChange(of: phase) { p in
            if p != .active { sharedText = ""; settings = "" }
        }
    }
}

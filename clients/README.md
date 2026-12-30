# CyberShield companion clients

These prototypes gather selected inputs locally, without bearer tokens or automatic network transmission. To run a paid check, sign in to the Workezzy agency workspace, open Add-ons → CyberShield → Devices, select your enrolled device and paste the reviewed content. Codes report settings only. They cannot prove device identity or integrity.

| Target | Build or run | Verification boundary |
|---|---|---|
| Windows | Run windows/build.ps1 with .NET Framework 4.8 installed | C# compiled. Application Control blocked execution of the unsigned self-test. Requires approved signing, runtime and provider validation. |
| Android | Open android in Android Studio with Gradle 8.9, JDK 17 and SDK 35 | No local Android toolchain. Check secure lock, encryption and shared plain text on-device. |
| iOS | Run xcodegen generate inside ios and open CyberShield.xcodeproj in Xcode. Set an authorized signing team. | Requires macOS, Xcode and device testing. Manual paste only. |
| macOS and Linux | node unix/desktop.mjs --read-settings | FileVault or lsblk output parsing tested with synthetic data. Native runtime pending. |
| Chromium | Load browser as an unpacked extension in a dedicated development profile | Origin extraction tested. Browser integration and distribution review pending. |

Run Vitest against clients/ from the frontend root. These are manual handoffs, without autonomous malware detection, filtering, blocking, containment, background services or update channels. No platform is certified for release.

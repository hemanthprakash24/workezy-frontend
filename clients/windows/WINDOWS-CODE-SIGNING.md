# Cyber THaD Windows Code Signing & Smart App Control Guide

## Why `CyberShieldService.exe` Was Blocked
On this Windows 11 host, **Windows Smart App Control** is enabled (`SmartAppControlState = On`, registry `HKLM\SYSTEM\CurrentControlSet\Control\CI\Policy\VerifiedAndReputablePolicyState = 0x1`) and enforced by **Windows Code Integrity** (Policy ID `{0283ac0f-fff1-49ae-ada1-8a933130cad6}`, Event IDs `3033` and `3077` in `Microsoft-Windows-CodeIntegrity/Operational`).

`Get-AuthenticodeSignature` on `clients\windows\build\CyberShieldService.exe` reports:
- `Status`: `NotSigned`
- `SignatureType`: `None`
- `SignerCertificate`: none

Under Smart App Control, Windows blocks any executable, service, or script that does not carry a trusted **Authenticode** signature from a recognized public Certificate Authority (or Microsoft Trusted Signing / Microsoft Store) and valid Microsoft Intelligent Security Graph reputation.

> **Do NOT disable Smart App Control or Windows Defender.** Self-signed certificates do **not** satisfy Smart App Control on customer machines.

## Production Code-Signing Architecture
All Cyber THaD Windows deliverables are covered by [`sign-release.ps1`](./sign-release.ps1) and [`.github/workflows/windows-code-signing.yml`](../../.github/workflows/windows-code-signing.yml):
1. **Service binary:** `clients/windows/build/CyberShieldService.exe` (`WorkezzyCyberTHaDService`)
2. **Desktop companion:** `clients/windows/build/CyberShield.exe`
3. **Installer & uninstaller scripts:** `clients/windows/install-service.ps1`, `clients/windows/uninstall-service.ps1`
4. **Packaged MSIX / Launchers:** `clients/windows/build/*.msix`, `AIChiefs.exe`, `HireSmart.exe`
5. **Update integrity manifest:** `clients/windows/build/windows-release-manifest.json` (SHA-256 hashes + Authenticode status)

## Required Owner Actions for Trusted Signing
1. **Recommended — Microsoft Azure Trusted Signing** (fastest Smart App Control acceptance):
   - Register Workezzy's business identity in Azure Portal (`Trusted Signing` account + identity validation + certificate profile).
   - Add GitHub Actions secrets: `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `TRUSTED_SIGNING_ENDPOINT`, `TRUSTED_SIGNING_ACCOUNT`, `TRUSTED_SIGNING_PROFILE`.
2. **Alternative — OV/EV Authenticode Certificate (DigiCert / Sectigo / GlobalSign)**:
   - Complete organization/EV vetting and configure `CODESIGN_PFX_BASE64` + `CODESIGN_PFX_PASSWORD` (or HSM/token thumbprint) in CI.
3. **Run & Verify:**
   - Trigger `.github/workflows/windows-code-signing.yml` or run `.\clients\windows\sign-release.ps1 -Mode TrustedSigning` (or `-Mode Pfx`) and verify with `.\clients\windows\sign-release.ps1 -Mode VerifyOnly`.

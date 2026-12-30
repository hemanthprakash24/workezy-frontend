# Cyber THaD Windows MSIX release
The current companion checks Windows settings, can request a Defender quick scan, and optionally pairs with a paid customer account. It is not a continuous endpoint-protection engine.
 
## Store packaging
Create a Microsoft Store developer account and reserve the app name in Partner Center. Copy the exact Package/Identity/Name, Package/Identity/Publisher, and PublisherDisplayName from Product identity. Do not invent or self-sign a publisher for public distribution.

Run from the frontend repository:
```powershell
.\clients\windows\build-msix.ps1 -IdentityName "<Partner Center Name>" -Publisher "<Partner Center Publisher>" -PublisherDisplayName "<Partner Center publisher display name>" -Version "0.1.0.0"
```

The output is an unsigned x64 MSIX submission candidate, not a public download. Test clean Windows installation and operation using a Microsoft-approved test/flight workflow; submit only accurate capability descriptions and privacy policy. Microsoft signs Store MSIX packages after successful certification. Verify the published package and actual install before replacing the website's preview download. For direct EXE distribution, obtain a trusted Authenticode code-signing identity and timestamp signatures; never instruct customers to disable SmartScreen or install an untrusted root.
 
Build-only validation:
```powershell
.\clients\windows\build-msix.ps1 -IdentityName Workezzy.CyberTHaD.Preview -Publisher "CN=Workezzy Preview Validation" -PublisherDisplayName "Workezzy Preview Validation" -PreviewValidationOnly
```
This generates an isolated, unsigned preview package solely for structural verification. Do not distribute or install it as a release.

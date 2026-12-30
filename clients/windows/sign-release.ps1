<#
.SYNOPSIS
  Production Authenticode signing and verification workflow for all Workezzy Cyber THaD
  Windows executables, background services, installer scripts, and MSIX packages.

.DESCRIPTION
  Supports:
    -VerifyOnly   Checks Authenticode signatures across all Windows release artifacts using
                  Get-AuthenticodeSignature and signtool.exe without modifying files.
    -Mode Pfx     Signs all artifacts using a trusted CA-issued Authenticode PFX
                  (or Windows Certificate Store thumbprint) + RFC 3161 SHA-256 timestamp.
    -Mode TrustedSigning
                  Signs all artifacts using Microsoft Azure Trusted Signing dlib + signtool.exe.

  Never disables Windows Defender, Smart App Control, or Windows Code Integrity.
#>
[CmdletBinding()]
param(
    [ValidateSet('VerifyOnly', 'Pfx', 'CertStore', 'TrustedSigning')]
    [string]$Mode = 'VerifyOnly',

    [string]$PfxPath = $env:CODESIGN_PFX_PATH,
    [string]$PfxPassword = $env:CODESIGN_PFX_PASSWORD,
    [string]$CertThumbprint = $env:CODESIGN_CERT_THUMBPRINT,
    [string]$TimestampUrl = 'http://timestamp.digicert.com',

    [string]$TrustedSigningDlib = $env:TRUSTED_SIGNING_DLIB_PATH,
    [string]$TrustedSigningMetadata = $env:TRUSTED_SIGNING_METADATA_PATH,

    [switch]$IncludeLaunchers
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$buildDir = Join-Path $root 'build'

function Find-SignTool {
    $kitsRoot = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'
    if (Test-Path $kitsRoot) {
        $found = Get-ChildItem -Path $kitsRoot -Filter 'signtool.exe' -Recurse -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match '\\x64\\signtool\.exe$' } |
            Sort-Object FullName -Descending |
            Select-Object -First 1
        if ($found) { return $found.FullName }
    }
    $cmd = Get-Command 'signtool.exe' -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    return $null
}

$targets = @(
    (Join-Path $buildDir 'CyberShieldService.exe'),
    (Join-Path $buildDir 'CyberShield.exe'),
    (Join-Path $root 'install-service.ps1'),
    (Join-Path $root 'uninstall-service.ps1')
)

if ($IncludeLaunchers) {
    $targets += @(
        (Join-Path $buildDir 'AIChiefs.exe'),
        (Join-Path $buildDir 'HireSmart.exe')
    )
}

$msixFiles = Get-ChildItem -Path $buildDir -Filter '*.msix' -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notlike '*UNSIGNED-NOT-FOR-DISTRIBUTION*' }
foreach ($m in $msixFiles) {
    $targets += $m.FullName
}

$existingTargets = $targets | Where-Object { Test-Path $_ }
if ($existingTargets.Count -eq 0) {
    throw "No Windows build artifacts found in $buildDir. Run build.ps1 and build-service.ps1 first."
}

$signTool = Find-SignTool
Write-Output "SignTool: $(if ($signTool) { $signTool } else { 'NOT FOUND' })"
Write-Output "Mode: $Mode"

if ($Mode -eq 'Pfx') {
    if (-not $signTool) { throw 'signtool.exe is required for Pfx signing.' }
    if (-not $PfxPath -or -not (Test-Path $PfxPath)) { throw 'CODESIGN_PFX_PATH / -PfxPath is required.' }
    if (-not $PfxPassword) { throw 'CODESIGN_PFX_PASSWORD / -PfxPassword is required.' }

    foreach ($file in $existingTargets) {
        Write-Output "Signing (PFX SHA-256 + RFC3161): $file"
        & $signTool sign /fd SHA256 /tr $TimestampUrl /td SHA256 /f $PfxPath /p $PfxPassword $file
        if ($LASTEXITCODE -ne 0) { throw "signtool failed for $file (exit $LASTEXITCODE)" }
    }
}
elseif ($Mode -eq 'CertStore') {
    if (-not $signTool) { throw 'signtool.exe is required for CertStore signing.' }
    if (-not $CertThumbprint) { throw 'CODESIGN_CERT_THUMBPRINT / -CertThumbprint is required.' }

    foreach ($file in $existingTargets) {
        Write-Output "Signing (CertStore SHA-256 + RFC3161): $file"
        & $signTool sign /fd SHA256 /tr $TimestampUrl /td SHA256 /sha1 $CertThumbprint $file
        if ($LASTEXITCODE -ne 0) { throw "signtool failed for $file (exit $LASTEXITCODE)" }
    }
}
elseif ($Mode -eq 'TrustedSigning') {
    if (-not $signTool) { throw 'signtool.exe is required for TrustedSigning.' }
    if (-not $TrustedSigningDlib -or -not (Test-Path $TrustedSigningDlib)) {
        throw 'TRUSTED_SIGNING_DLIB_PATH / -TrustedSigningDlib (Azure.CodeSigning.Dlib.dll) is required.'
    }
    if (-not $TrustedSigningMetadata -or -not (Test-Path $TrustedSigningMetadata)) {
        throw 'TRUSTED_SIGNING_METADATA_PATH / -TrustedSigningMetadata (metadata.json) is required.'
    }

    foreach ($file in $existingTargets) {
        Write-Output "Signing (Azure Trusted Signing): $file"
        & $signTool sign /v /debug /fd SHA256 /tr 'http://timestamp.acs.microsoft.com' /td SHA256 /dlib $TrustedSigningDlib /dmdf $TrustedSigningMetadata $file
        if ($LASTEXITCODE -ne 0) { throw "Trusted Signing failed for $file (exit $LASTEXITCODE)" }
    }
}

$allValid = $true
$results = @()
foreach ($file in $existingTargets) {
    $sig = Get-AuthenticodeSignature -FilePath $file
    $signtoolOk = $false
    if ($signTool -and $file -notlike '*.ps1' -and $sig.Status -eq 'Valid') {
        $prevEap = $ErrorActionPreference
        $ErrorActionPreference = 'Continue'
        & $signTool verify /pa /all $file 2>&1 | Out-Null
        $signtoolOk = ($LASTEXITCODE -eq 0)
        $ErrorActionPreference = $prevEap
    }
    $results += [PSCustomObject]@{
        File            = [System.IO.Path]::GetFileName($file)
        Status          = $sig.Status.ToString()
        Signer          = if ($sig.SignerCertificate) { $sig.SignerCertificate.Subject } else { 'None' }
        Timestamped     = [bool]$sig.TimeStamperCertificate
        SignToolVerify  = $signtoolOk
    }
    if ($sig.Status -ne 'Valid') {
        $allValid = $false
    }
}

$results | Format-Table -AutoSize

# Generate SHA-256 checksum manifest for update integrity verification
$manifestPath = Join-Path $buildDir 'windows-release-manifest.json'
$manifest = @{
    generatedAtUtc = (Get-Date).ToUniversalTime().ToString('o')
    allSignaturesValid = $allValid
    artifacts = @(
        foreach ($file in $existingTargets) {
            $hash = (Get-FileHash -Path $file -Algorithm SHA256).Hash.ToLowerInvariant()
            $sig = Get-AuthenticodeSignature -FilePath $file
            @{
                file = [System.IO.Path]::GetFileName($file)
                sha256 = $hash
                authenticodeStatus = $sig.Status.ToString()
            }
        }
    )
}
$manifest | ConvertTo-Json -Depth 4 | Set-Content -Path $manifestPath -Encoding UTF8
Write-Output "Wrote manifest: $manifestPath"

if (-not $allValid) {
    Write-Warning 'One or more Windows artifacts are NotSigned or invalid. Smart App Control will block unsigned binaries.'
    exit 2
}

Write-Output 'All Windows Cyber THaD artifacts have valid Authenticode signatures.'

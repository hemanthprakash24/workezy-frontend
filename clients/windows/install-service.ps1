$ErrorActionPreference = 'Stop'
$serviceName = 'WorkezzyCyberTHaDService'
$exePath = Join-Path $PSScriptRoot 'build\CyberShieldService.exe'

if (-not (Test-Path $exePath)) {
    throw "Service binary not found at $exePath. Run build-service.ps1 first."
}

$sig = Get-AuthenticodeSignature -FilePath $exePath
if ($sig.Status -ne 'Valid') {
    throw "Service binary $exePath is $($sig.Status). Sign with a trusted Authenticode certificate via sign-release.ps1 before installing."
}

$existing = sc.exe query $serviceName 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Output "Stopping existing $serviceName..."
    sc.exe stop $serviceName | Out-Null
    Start-Sleep -Seconds 2
    sc.exe delete $serviceName | Out-Null
    Start-Sleep -Seconds 1
}

sc.exe create $serviceName binPath= "`"$exePath`"" start= auto DisplayName= "Workezzy Cyber THaD Background Security Service"
if ($LASTEXITCODE -ne 0) {
    throw "Failed to create service $serviceName (run as Administrator)."
}

sc.exe description $serviceName "Continuous background endpoint security monitoring for Workezzy Cyber THaD." | Out-Null
sc.exe failure $serviceName reset= 86400 actions= restart/5000/restart/10000/restart/30000
if ($LASTEXITCODE -ne 0) {
    throw "Failed to configure failure recovery for $serviceName."
}

sc.exe start $serviceName
if ($LASTEXITCODE -ne 0) {
    Write-Warning "Service created and configured, but failed to start automatically (exit code $LASTEXITCODE)."
} else {
    Write-Output "$serviceName installed and started."
}

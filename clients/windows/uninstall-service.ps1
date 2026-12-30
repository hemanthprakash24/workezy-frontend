$ErrorActionPreference = 'Stop'
$serviceName = 'WorkezzyCyberTHaDService'

sc.exe query $serviceName 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Output "$serviceName is not installed."
    exit 0
}

Write-Output "Stopping $serviceName..."
sc.exe stop $serviceName 2>$null | Out-Null
Start-Sleep -Seconds 2

Write-Output "Deleting $serviceName..."
sc.exe delete $serviceName
if ($LASTEXITCODE -ne 0) {
    throw "Failed to delete service $serviceName (run as Administrator)."
}
Write-Output "$serviceName uninstalled."

$ErrorActionPreference = 'Stop'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $compiler)) {
    throw "C# compiler not found at $compiler"
}
$build = New-Item -Path (Join-Path $PSScriptRoot 'build') -ItemType Directory -Force
$output = Join-Path $build.FullName 'CyberShieldService.exe'
$source = Join-Path $PSScriptRoot 'CyberShieldService.cs'

& $compiler /nologo /target:exe /codepage:65001 `
    /reference:System.ServiceProcess.dll `
    /reference:System.Management.dll `
    /reference:System.Net.Http.dll `
    /reference:System.Web.Extensions.dll `
    /reference:System.Security.dll `
    "/out:$output" $source

if ($LASTEXITCODE -ne 0) {
    throw "Compiler failure (exit code $LASTEXITCODE)"
}
Write-Output "CyberShieldService compiled successfully: $output"

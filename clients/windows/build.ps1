$ErrorActionPreference='Stop'
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$build=New-Item -Path (Join-Path $PSScriptRoot 'build') -ItemType Directory -Force
$output=Join-Path $build.FullName 'CyberShield.exe'
& $compiler /nologo /target:winexe /codepage:65001 /reference:System.Management.dll /reference:System.Security.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.Numerics.dll /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll /reference:Microsoft.CSharp.dll "/out:$output" (Join-Path $PSScriptRoot 'Companion.cs')
if ($LASTEXITCODE) { throw 'Compiler failure' }
Write-Output 'Companion compiled successfully.'

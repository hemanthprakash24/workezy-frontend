[CmdletBinding()]
param(
  [Parameter(Mandatory=$true)][ValidatePattern('^[A-Za-z0-9.-]{3,50}$')][string]$IdentityName,
  [Parameter(Mandatory=$true)][ValidateNotNullOrEmpty()][string]$Publisher,
  [Parameter(Mandatory=$true)][ValidateNotNullOrEmpty()][string]$PublisherDisplayName,
  [ValidatePattern('^\d+\.\d+\.\d+\.0$')][string]$Version='0.1.0.0',
  [ValidateSet("CyberTHaD","AIChiefs","HireSmart")][string]$Product="CyberTHaD",
  [switch]$PreviewValidationOnly
)
$ErrorActionPreference='Stop'
if ($IdentityName -like 'Workezzy.*.Preview' -and -not $PreviewValidationOnly) { throw 'Use the exact reserved identity from Partner Center.' }
if ($PreviewValidationOnly -and $IdentityName -ne "Workezzy.$Product.Preview") { throw 'Preview validation requires the non-release preview identity.' }
$sdkRoot=Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'
$makeAppx=Get-ChildItem -LiteralPath $sdkRoot -Directory | Where-Object {$_.Name -match '^10\.0\.\d+\.\d+$'} | Sort-Object {[version]$_.Name} -Descending | ForEach-Object { Join-Path $_.FullName 'x64\makeappx.exe' } | Where-Object {Test-Path -LiteralPath $_} | Select-Object -First 1
if (-not $makeAppx) { throw 'Windows SDK MakeAppx.exe is required.' }
$build=New-Item -ItemType Directory -Path (Join-Path $PSScriptRoot 'build') -Force
switch ($Product) {
  'CyberTHaD' {
    & (Join-Path $PSScriptRoot 'build.ps1')
    $source=Join-Path $build.FullName 'CyberShield.exe'
    $appTitle='Cyber THaD Windows Companion'
    $description='Windows settings checks and optional device connection. Not continuous endpoint protection.'
  }
  'AIChiefs' {
    $appTitle='Workezzy AI Boardroom'
    $description='Opens the independent AI CEO or AI Chief Sales Officer web workspace.'
    $entry='AiChiefsEntry.cs'
  }
  'HireSmart' {
    $appTitle='Workezzy HireSmart'
    $description='Opens the HireSmart recruiter and candidate web workspaces.'
    $entry='HireSmartEntry.cs'
  }
}
if ($Product -ne 'CyberTHaD') {
  $compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
  $source=Join-Path $build.FullName "$Product.exe"
  & $compiler /nologo /target:winexe /codepage:65001 /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "/out:$source" (Join-Path $PSScriptRoot $entry) (Join-Path $PSScriptRoot 'WorkezzyAppLauncher.cs')
  if ($LASTEXITCODE -ne 0) {throw 'Launcher compiler failure'}
}
$payloadName="$Product.exe"
$staging=Join-Path $PSScriptRoot ('build\msix-staging-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $staging | Out-Null
$assetDir=Join-Path $staging 'Assets'
New-Item -ItemType Directory -Path $assetDir | Out-Null
Copy-Item -LiteralPath $source -Destination (Join-Path $staging $payloadName)
Add-Type -AssemblyName System.Drawing
$logo=[System.Drawing.Image]::FromFile((Join-Path $PSScriptRoot '..\..\public\workezzy-logo.png'))
try {
  $iconCrop=[System.Drawing.Rectangle]::new(86,116,540,506)
  foreach ($size in @(44,50,150)) {
    $bitmap=[System.Drawing.Bitmap]::new($size,$size)
    $g=[System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $g.Clear([System.Drawing.Color]::Transparent)
      $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $margin=[int][Math]::Max(2,[Math]::Round($size*.08))
      $side=$size-2*$margin
      $g.DrawImage($logo,[System.Drawing.Rectangle]::new($margin,$margin,$side,$side),$iconCrop,[System.Drawing.GraphicsUnit]::Pixel)
      $bitmap.Save((Join-Path $assetDir "Logo$size.png"),[System.Drawing.Imaging.ImageFormat]::Png)
    } finally {$g.Dispose();$bitmap.Dispose()}
  }
} finally {$logo.Dispose()}
$identity=[System.Security.SecurityElement]::Escape($IdentityName)
$pub=[System.Security.SecurityElement]::Escape($Publisher)
$display=[System.Security.SecurityElement]::Escape($PublisherDisplayName)
$manifest=@"
<?xml version="1.0" encoding="utf-8"?>
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
 xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
 xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
 IgnorableNamespaces="uap rescap">
 <Identity Name="$identity" Publisher="$pub" Version="$Version" ProcessorArchitecture="x64"/>
 <Properties>
  <DisplayName>$appTitle</DisplayName>
  <PublisherDisplayName>$display</PublisherDisplayName>
  <Description>$description</Description>
  <Logo>Assets\Logo50.png</Logo>
 </Properties>
 <Dependencies><TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0"/></Dependencies>
 <Resources><Resource Language="en-us"/></Resources>
 <Applications>
  <Application Id="$Product" Executable="$payloadName" EntryPoint="Windows.FullTrustApplication">
   <uap:VisualElements DisplayName="$appTitle" Description="$description" BackgroundColor="transparent" Square150x150Logo="Assets\Logo150.png" Square44x44Logo="Assets\Logo44.png"/>
  </Application>
 </Applications>
 <Capabilities><rescap:Capability Name="runFullTrust"/></Capabilities>
</Package>
"@
[IO.File]::WriteAllText((Join-Path $staging 'AppxManifest.xml'),$manifest,[Text.UTF8Encoding]::new($false))
$channel=if ($PreviewValidationOnly) {'PREVIEW-UNSIGNED-NOT-FOR-DISTRIBUTION'} else {'STORE-SUBMISSION-UNSIGNED'}
$out=Join-Path $PSScriptRoot "build\$Product-$Version-$channel.msix"
if (Test-Path -LiteralPath $out) { throw "Output already exists: $out; move it aside or increment the version." }
& $makeAppx pack /d $staging /p $out
if ($LASTEXITCODE -ne 0) {throw "MakeAppx validation failed: $LASTEXITCODE"}
Get-FileHash -LiteralPath $out -Algorithm SHA256
Write-Output "Package constructed: $out. Not signed or installed. Partner Center certification and signing remain required."

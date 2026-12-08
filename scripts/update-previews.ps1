# Takes a picture of every prototype for the start page (public\previews).
# The local server must be running. Run from anywhere:
#   powershell -ExecutionPolicy Bypass -File scripts\update-previews.ps1
# Add page names to refresh only those:  ... update-previews.ps1 meeting flight
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Names)

Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root 'public\previews'
$work = Join-Path $env:TEMP 'mui-previews'
New-Item -ItemType Directory -Force $out, $work | Out-Null

$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe" }

if (-not $Names) { $Names = Get-ChildItem (Join-Path $root 'pages') -Directory -Name }

foreach ($name in $Names) {
  $png = Join-Path $work "$name.png"
  Remove-Item $png -ErrorAction Ignore
  $arguments = @(
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    "--user-data-dir=`"$work\profile`"", '--window-size=1280,836', '--virtual-time-budget=8000',
    "--screenshot=`"$png`"", "http://localhost:5173/pages/$name/"
  )
  Start-Process $edge -ArgumentList $arguments -Wait
  if (-not (Test-Path $png)) { Write-Output "FAILED $name"; continue }

  # Cut off the 36px "Back to the task" strip and save a smaller JPEG.
  $source = [System.Drawing.Image]::FromFile($png)
  $small = New-Object System.Drawing.Bitmap 960, 600
  $g = [System.Drawing.Graphics]::FromImage($small)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($source, (New-Object System.Drawing.Rectangle 0, 0, 960, 600), 0, 36, 1280, 800, 'Pixel')
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $quality = New-Object System.Drawing.Imaging.EncoderParameters 1
  $quality.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 86L
  $small.Save((Join-Path $out "$name.jpg"), $codec, $quality)
  $g.Dispose(); $small.Dispose(); $source.Dispose()
  Write-Output "ok $name"
}

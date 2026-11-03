# Dotori Janggi Learning (DJL) Web Packaging Script
$ErrorActionPreference = "Stop"

$djlRoot = "D:\dotoritools\DJL"
$distDir = Join-Path $djlRoot "dist"
$webDistDir = Join-Path $djlRoot "web_dist"
$pkgDir = "D:\Package\Dotori_Janggi_Learning"
$zipPath = Join-Path $pkgDir "Dotori-JanggiLearning-web.zip"
$stageDir = Join-Path $djlRoot "release\web_staging"

Write-Host "1. Staging web files..."
if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }
New-Item -ItemType Directory -Path $stageDir -Force | Out-Null

# Copy fresh dist to stage
Copy-Item -Path "$distDir\*" -Destination $stageDir -Recurse -Force

# Copy bat file from web_dist if present
$existingBats = Get-ChildItem -Path $webDistDir -Filter "*.bat" -ErrorAction SilentlyContinue
foreach ($bat in $existingBats) {
    Copy-Item $bat.FullName -Destination $stageDir -Force
}

Write-Host "2. Updating web_dist..."
# Copy back from stage to web_dist so web_dist is completely up-to-date and clean
if (Test-Path $webDistDir) { Remove-Item $webDistDir -Recurse -Force }
New-Item -ItemType Directory -Path $webDistDir -Force | Out-Null
Copy-Item -Path "$stageDir\*" -Destination $webDistDir -Recurse -Force

Write-Host "3. Creating zip package..."
if (-not (Test-Path $pkgDir)) {
    New-Item -ItemType Directory -Path $pkgDir -Force | Out-Null
}
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}
Compress-Archive -Path "$stageDir\*" -DestinationPath $zipPath -Force

$releaseDir = Join-Path $djlRoot "release"
if (Test-Path $releaseDir) {
    Copy-Item $zipPath -Destination (Join-Path $releaseDir "Dotori-JanggiLearning-web.zip") -Force
}

Remove-Item $stageDir -Recurse -Force

Write-Host "SUCCESS: Web package created."
Get-Item $zipPath | Select-Object Name, Length, LastWriteTime

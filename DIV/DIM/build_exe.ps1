[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "  Dotori Image Viewer - Standalone Executable Builder (.NET 8.0 LTS)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

# 1. 64비트 dotnet.exe 경로 직접 확인
$dotnetCmd = "dotnet"
if (Test-Path "$env:ProgramFiles\dotnet\dotnet.exe") {
    $dotnetCmd = "$env:ProgramFiles\dotnet\dotnet.exe"
    $env:Path = "$env:ProgramFiles\dotnet;" + $env:Path
} elseif (Test-Path "$env:ProgramW6432\dotnet\dotnet.exe") {
    $dotnetCmd = "$env:ProgramW6432\dotnet\dotnet.exe"
    $env:Path = "$env:ProgramW6432\dotnet;" + $env:Path
}

# 2. SDK 폴더 확인
$sdkDetected = $null
if (Test-Path "$env:ProgramFiles\dotnet\sdk") {
    $sdkDirs = Get-ChildItem -Directory "$env:ProgramFiles\dotnet\sdk" -ErrorAction SilentlyContinue
    if ($sdkDirs.Count -gt 0) {
        $sdkDetected = $sdkDirs[-1].Name + " (64-bit)"
    }
}

if (-not $sdkDetected) {
    try {
        $sdks = & $dotnetCmd --list-sdks 2>$null
        if ($sdks -and $sdks.Count -gt 0) {
            $sdkDetected = $sdks[0]
        }
    } catch {}
}

if ($sdkDetected) {
    Write-Host "[OK] .NET SDK 확인 완료: $sdkDetected" -ForegroundColor Green
} else {
    Write-Host "[안내] SDK 탐색을 건너뛰고 직접 dotnet publish 빌드를 시도합니다..." -ForegroundColor Yellow
}

$projFile = Join-Path $PSScriptRoot "DotoriView\DotoriView.csproj"
if (-not (Test-Path $projFile)) {
    $projFile = Join-Path $PSScriptRoot "DotoriView.csproj"
}

if (-not (Test-Path $projFile)) {
    Write-Host ""
    Write-Host "[오류] DotoriView.csproj 프로젝트 파일을 찾을 수 없습니다." -ForegroundColor Red
    Write-Host "ZIP 압축을 '여기에 풀기'로 완전히 푼 후 실행해주세요." -ForegroundColor Yellow
    Write-Host "현재 실행 경로: $PSScriptRoot" -ForegroundColor Gray
    Read-Host "계속하려면 Enter를 누르세요..."
    exit 1
}

$distDir = Join-Path $PSScriptRoot "dist"
Write-Host ""
Write-Host "[1단계] 무설치 독립형 DotoriImageViewer.exe 생성 시도..." -ForegroundColor Green
& $dotnetCmd publish $projFile -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:PublishTrimmed=false -o $distDir

if ($LASTEXITCODE -ne 0 -or -not (Test-Path (Join-Path $distDir "DotoriImageViewer.exe"))) {
    Write-Host "[2단계] 프레임워크 의존형 단일 EXE 빌드 시도..." -ForegroundColor Yellow
    & $dotnetCmd publish $projFile -c Release -p:PublishSingleFile=true -o $distDir
}

if ($LASTEXITCODE -ne 0 -or -not (Test-Path (Join-Path $distDir "DotoriImageViewer.exe"))) {
    Write-Host "[3단계] 기본 dotnet build 로 최종 생성 시도..." -ForegroundColor Yellow
    & $dotnetCmd build $projFile -c Release -o $distDir
}

$exePath = Join-Path $distDir "DotoriImageViewer.exe"
if (Test-Path $exePath) {
    Write-Host ""
    Write-Host "======================================================================" -ForegroundColor Green
    Write-Host "  [빌드 대성공!] dist\DotoriImageViewer.exe 가 생성되었습니다!" -ForegroundColor Green
    Write-Host "======================================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "  ★ 배포 안내:" -ForegroundColor Yellow
    Write-Host "    생성된 [dist\DotoriImageViewer.exe] 파일을 실행하거나 배포하세요." -ForegroundColor White
    Write-Host ""
    Start-Process explorer.exe $distDir
} else {
    Write-Host ""
    Write-Host "======================================================================" -ForegroundColor Red
    Write-Host "  [오류] 빌드에 실패했습니다. (ExitCode: $LASTEXITCODE)" -ForegroundColor Red
    Write-Host "======================================================================" -ForegroundColor Red
}

Write-Host ""
Read-Host "종료하려면 Enter 키를 누르세요..."
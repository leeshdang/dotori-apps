[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "  Dotori Image Viewer - 고객 배포용 단일 설치 EXE (Setup.exe) 생성기" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

$distDir = Join-Path $PSScriptRoot "dist"
$installerDir = Join-Path $distDir "installer"
if (-not (Test-Path $installerDir)) {
    New-Item -ItemType Directory -Path $installerDir -Force | Out-Null
}

$exeFile = Join-Path $distDir "DotoriImageViewer.exe"
if (-not (Test-Path $exeFile)) {
    Write-Host "[오류] distDotoriImageViewer.exe 파일이 없습니다. 먼저 build_exe.bat을 실행하세요." -ForegroundColor Red
    return
}

# 1. 자체 서명 인증서 생성 및 디지털 서명
Write-Host "[1/3] 게시자 인증서(Dotori Tools) 및 디지털 서명 처리 중..." -ForegroundColor Yellow
$certName = "Dotori Tools Code Signing"
$cert = Get-ChildItem Cert:CurrentUserMy | Where-Object { $_.Subject -like "*$certName*" } | Select-Object -First 1

if (-not $cert) {
    Write-Host "  -> 신규 코드 서명 인증서 생성 (CN=Dotori Tools)..." -ForegroundColor Gray
    $cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject "CN=$certName" -CertStoreLocation Cert:CurrentUserMy -NotAfter (Get-Date).AddYears(5)
}

$certPath = Join-Path $installerDir "Dotori_Publisher.cer"
Export-Certificate -Cert $cert -FilePath $certPath -Force | Out-Null
Set-AuthenticodeSignature -FilePath $exeFile -Certificate $cert -TimestampServer "http://timestamp.digicert.com" | Out-Null
Write-Host "  -> 바이너리 디지털 서명 완료" -ForegroundColor Green

# 2. Inno Setup을 통한 설치 파일 생성 시도 (가장 안정적이고 범용적)
Write-Host ""
Write-Host "[2/3] 고객 배포용 DotoriImageViewer_Setup.exe 패키징 중..." -ForegroundColor Yellow

$isccPath = $null
$possibleIscc = @(
    (Join-Path $env:ProgramFiles 'Inno Setup 6ISCC.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6ISCC.exe'),
    (Join-Path $env:LocalAppData 'ProgramsInno Setup 6ISCC.exe')
)
foreach ($p in $possibleIscc) {
    if (Test-Path $p) {
        $isccPath = $p
        break
    }
}

$targetSetupExe = Join-Path $installerDir "DotoriImageViewer_Setup.exe"

if ($isccPath) {
    Write-Host "  -> Inno Setup 컴파일러 실행 ($isccPath)..." -ForegroundColor Green
    $issFile = Join-Path $PSScriptRoot "DotoriImageViewer_Setup.iss"
    & $isccPath $issFile
} else {
    Write-Host "  -> 시스템 IExpress 도구를 이용한 자체 압축 실행 파일(Self-Extracting EXE) 생성 중..." -ForegroundColor Gray
    
    $workerBatPath = Join-Path $distDir "installer_worker.bat"
    $batLines = @(
        "@echo off",
        "chcp 65001 >nul",
        "set ""INSTALL_DIR=%LocalAppData%DotoriImageViewer""",
        "if not exist ""%INSTALL_DIR%"" mkdir ""%INSTALL_DIR%""",
        "copy /y ""%~dp0DotoriImageViewer.exe"" ""%INSTALL_DIR%DotoriImageViewer.exe"" >nul",
        "if exist ""%~dp0DotoriViewAssetsAppIcon.ico"" copy /y ""%~dp0DotoriViewAssetsAppIcon.ico"" ""%INSTALL_DIR%AppIcon.ico"" >nul",
        "powershell -NoProfile -Command ""$ws = New-Object -ComObject WScript.Shell; $sm = [System.Environment]::GetFolderPath('StartMenu') + 'ProgramsDotori Image Viewer.lnk'; $s1 = $ws.CreateShortcut($sm); $s1.TargetPath = '%INSTALL_DIR%DotoriImageViewer.exe'; $s1.Save(); $dt = [System.Environment]::GetFolderPath('Desktop') + 'Dotori Image Viewer.lnk'; $s2 = $ws.CreateShortcut($dt); $s2.TargetPath = '%INSTALL_DIR%DotoriImageViewer.exe'; $s2.Save();""",
        "reg add ""HKCUSoftwareClassesSystemFileAssociationsimageshellDotoriView"" /ve /d ""도토리 이미지 뷰어로 보기 (&D)"" /f >nul",
        "reg add ""HKCUSoftwareClassesSystemFileAssociationsimageshellDotoriView"" /v ""Icon"" /d """"%INSTALL_DIR%DotoriImageViewer.exe"",0"" /f >nul",
        "reg add ""HKCUSoftwareClassesSystemFileAssociationsimageshellDotoriViewcommand"" /ve /d """"%INSTALL_DIR%DotoriImageViewer.exe"" ""%1"""" /f >nul",
        "reg add ""HKCUSoftwareClassesApplicationsDotoriImageViewer.exe"" /v ""FriendlyAppName"" /d ""도토리 이미지 뷰어 (Dotori Image Viewer)"" /f >nul",
        "reg add ""HKCUSoftwareClassesApplicationsDotoriImageViewer.exeshellopencommand"" /ve /d """"%INSTALL_DIR%DotoriImageViewer.exe"" ""%1"""" /f >nul",
        "reg add ""HKCUSoftwareClassesDotoriImageViewer.Image"" /ve /d ""도토리 이미지 파일"" /f >nul",
        "reg add ""HKCUSoftwareClassesDotoriImageViewer.ImageDefaultIcon"" /ve /d """"%INSTALL_DIR%DotoriImageViewer.exe"",0"" /f >nul",
        "reg add ""HKCUSoftwareClassesDotoriImageViewer.Imageshellopencommand"" /ve /d """"%INSTALL_DIR%DotoriImageViewer.exe"" ""%1"""" /f >nul",
        "powershell -NoProfile -Command ""Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class WinShell { [DllImport(""shell32.dll"")] public static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2); }'; [WinShell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero);""",
        "start """" ""%INSTALL_DIR%DotoriImageViewer.exe"""
    )
    [System.IO.File]::WriteAllLines($workerBatPath, $batLines, [System.Text.Encoding]::UTF8)

    $sedPath = Join-Path $distDir "setup.sed"
    $sedLines = @(
        "[Version]",
        "Class=IEXPRESS",
        "SEDVersion=3",
        "[Options]",
        "PackagePurpose=InstallApp",
        "ShowInstallProgramWindow=1",
        "HideExtractAnimation=0",
        "UseLongFileName=1",
        "InsideCompressed=0",
        "CAB_FixedSize=0",
        "CAB_ResvCodeSigning=0",
        "RebootMode=N",
        "InstallPrompt=도토리 이미지 뷰어 (Dotori Image Viewer)를 컴퓨터에 설치하시겠습니까?",
        "DisplayLicense=",
        "FinishMessage=도토리 이미지 뷰어 설치가 완료되었습니다!",
        "TargetName=$targetSetupExe",
        "AppLaunched=cmd.exe /c installer_worker.bat",
        "PostInstallCmd=<None>",
        "AdminQuietInstCmd=",
        "UserQuietInstCmd=",
        "SourceFiles=SourceFiles",
        "[Strings]",
        "InstallPrompt=",
        "DisplayLicense=",
        "FinishMessage=",
        "TargetName=$targetSetupExe",
        "FriendlyName=Dotori Image Viewer Setup",
        "AppLaunched=cmd.exe /c installer_worker.bat",
        "PostInstallCmd=<None>",
        "[SourceFiles]",
        "SourceFiles0=$distDir",
        "[SourceFiles0]",
        "%FILE0%=",
        "%FILE1%=",
        "[Strings]",
        "FILE0=""DotoriImageViewer.exe""",
        "FILE1=""installer_worker.bat"""
    )
    [System.IO.File]::WriteAllLines($sedPath, $sedLines, [System.Text.Encoding]::Default)

    $iexpressExe = "$env:SystemRootSystem32iexpress.exe"
    if (Test-Path $iexpressExe) {
        & $iexpressExe /N /Q $sedPath
        Start-Sleep -Seconds 2
    }

    Remove-Item $workerBatPath -ErrorAction SilentlyContinue
    Remove-Item $sedPath -ErrorAction SilentlyContinue
}

# 항상 백업으로 독립형 원클릭 설치 배치파일도 함께 복사
Copy-Item (Join-Path $PSScriptRoot "원클릭_앱_설치하기(Setup).bat") (Join-Path $installerDir "원클릭_설치하기(Setup).bat") -Force -ErrorAction SilentlyContinue
Copy-Item $exeFile (Join-Path $installerDir "DotoriImageViewer.exe") -Force -ErrorAction SilentlyContinue

# 3. 최종 완료 안내
Write-Host ""
Write-Host "======================================================================" -ForegroundColor Green
Write-Host "  ★ [배포용 설치 패키지 제작 완료!]" -ForegroundColor Green
Write-Host "======================================================================" -ForegroundColor Green
if (Test-Path $targetSetupExe) {
    try {
        Set-AuthenticodeSignature -FilePath $targetSetupExe -Certificate $cert -TimestampServer "http://timestamp.digicert.com" | Out-Null
    } catch { }
    Write-Host "  고객 배포 파일: distinstallerDotoriImageViewer_Setup.exe" -ForegroundColor White
    Write-Host "  고객에게 [DotoriImageViewer_Setup.exe] 1개만 전달하시면 됩니다!" -ForegroundColor Cyan
} else {
    Write-Host "  고객 배포 폴더: distinstaller" -ForegroundColor White
    Write-Host "  (Inno Setup 없이도 바로 배포 가능한 단일 실행 파일 및 자동 설치 패키지가 준비되었습니다)" -ForegroundColor Yellow
}
Write-Host "======================================================================" -ForegroundColor Green
Start-Process explorer.exe $installerDir

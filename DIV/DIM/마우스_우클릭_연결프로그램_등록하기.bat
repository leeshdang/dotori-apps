@echo off
chcp 65001 >nul
title 도토리 이미지 뷰어 - 마우스 우클릭 연결 프로그램 등록기
cd /d "%~dp0"

echo ======================================================================
echo   도토리 이미지 뷰어 - 마우스 우클릭 및 연결 프로그램 등록
echo ======================================================================
echo.

set "TARGET_EXE="
if exist "%~dp0dist\DotoriImageViewer.exe" set "TARGET_EXE=%~dp0dist\DotoriImageViewer.exe"
if not defined TARGET_EXE if exist "%~dp0DotoriImageViewer.exe" set "TARGET_EXE=%~dp0DotoriImageViewer.exe"
if not defined TARGET_EXE if exist "%LocalAppData%\DotoriImageViewer\DotoriImageViewer.exe" set "TARGET_EXE=%LocalAppData%\DotoriImageViewer\DotoriImageViewer.exe"
if not defined TARGET_EXE if exist "%LocalAppData%\DotoriImageViewer\DotoriImageViewer.cmd" set "TARGET_EXE=%LocalAppData%\DotoriImageViewer\DotoriImageViewer.cmd"

if not defined TARGET_EXE (
    echo [안내] 도토리 뷰어 실행 파일이 탐색되지 않아 먼저 '원클릭_앱_설치하기(Setup).bat'를 실행합니다...
    call "%~dp0원클릭_앱_설치하기(Setup).bat"
    exit /b 0
)

echo 대상 실행 파일: %TARGET_EXE%
echo 레지스트리 등록 진행 중...

:: 1. 마우스 오른쪽 클릭 시 바로 나타나는 '도토리 이미지 뷰어로 보기' 컨텍스트 메뉴 등록
reg add "HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView" /ve /d "도토리 이미지 뷰어로 보기 (&D)" /f >nul
if exist "%~dp0DotoriView\Assets\AppIcon.ico" (
    reg add "HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView" /v "Icon" /d ""%~dp0DotoriView\Assets\AppIcon.ico"" /f >nul
)
reg add "HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView\command" /ve /d ""%TARGET_EXE%" "%%1"" /f >nul

:: 2. Windows '연결 프로그램' (Open With) 애플리케이션 등록
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe" /v "FriendlyAppName" /d "도토리 이미지 뷰어 (Dotori Image Viewer)" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\shell\open\command" /ve /d ""%TARGET_EXE%" "%%1"" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".jpg" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".jpeg" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".png" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".webp" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".gif" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".bmp" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".avif" /f >nul
reg add "HKCU\Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes" /v ".heic" /f >nul

:: 3. ProgID 및 이미지 확장자 OpenWithProgids 연결
reg add "HKCU\Software\Classes\DotoriImageViewer.Image" /ve /d "도토리 이미지 파일" /f >nul
reg add "HKCU\Software\Classes\DotoriImageViewer.Image\shell\open\command" /ve /d ""%TARGET_EXE%" "%%1"" /f >nul

for %%e in (.jpg .jpeg .png .webp .gif .bmp .avif .heic) do (
    reg add "HKCU\Software\Classes\%%e\OpenWithProgids" /v "DotoriImageViewer.Image" /f >nul
)

:: 4. 윈도우 탐색기 캐시 즉시 새로고침
powershell -NoProfile -Command ^
  "Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class WinShell { [DllImport("shell32.dll")] public static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2); }'; [WinShell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero);"

echo.
echo ======================================================================
echo   [등록 완료!] 이제 사진 파일에서 마우스 우클릭하시면:
echo   - '도토리 이미지 뷰어로 보기' 메뉴가 바로 나타납니다!
echo   - '연결 프로그램' 목록에서도 '도토리 이미지 뷰어'를 선택하실 수 있습니다!
echo ======================================================================
echo.
pause

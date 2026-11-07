@echo off
chcp 65001 >nul
title Dotori Image Viewer - 원클릭 자동 설치 프로그램
cd /d "%~dp0"

echo ======================================================================
echo   Dotori Image Viewer (도토리 이미지 뷰어) - 원클릭 설치 마법사
echo ======================================================================
echo.
echo [1/3] 설치 디렉토리 구성 중...
set "INSTALL_DIR=%LocalAppData%\DotoriImageViewer"
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

:: 아이콘 복사
if exist "%~dp0DotoriView\Assets\AppIcon.ico" copy /y "%~dp0DotoriView\Assets\AppIcon.ico" "%INSTALL_DIR%\AppIcon.ico" >nul
if exist "%~dp0AppIcon.ico" copy /y "%~dp0AppIcon.ico" "%INSTALL_DIR%\AppIcon.ico" >nul

:: 실행 바이너리 또는 단독 런처 설치
set "TARGET_EXE="
if exist "%~dp0dist\DotoriImageViewer.exe" (
    echo [2/3] 컴파일된 C# 네이티브 실행 파일 복사 중...
    copy /y "%~dp0dist\DotoriImageViewer.exe" "%INSTALL_DIR%\DotoriImageViewer.exe" >nul
    set "TARGET_EXE=%INSTALL_DIR%\DotoriImageViewer.exe"
) else if exist "%~dp0DotoriImageViewer.exe" (
    copy /y "%~dp0DotoriImageViewer.exe" "%INSTALL_DIR%\DotoriImageViewer.exe" >nul
    set "TARGET_EXE=%INSTALL_DIR%\DotoriImageViewer.exe"
) else (
    echo [2/3] 데스크톱 전용 런처 구성 중...
    :: 고성능 전용 앱 런처 스크립트 생성
    (
        echo @echo off
        echo chcp 65001 ^>nul
        echo set "EDGE="
        echo if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
        echo if not defined EDGE if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
        echo if not defined EDGE if exist "%LocalAppData%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%LocalAppData%\Microsoft\Edge\Application\msedge.exe"
        echo set "URL=https://ais-pre-fbisfz4md2gkpd55ugzpfz-581523881998.asia-east1.run.app"
        echo if defined EDGE (
        echo     start "" "%%EDGE%%" --app="%%URL%%" --window-size=1280,820
        echo ) else (
        echo     start "" "%%URL%%"
        echo )
    ) > "%INSTALL_DIR%\DotoriImageViewer.cmd"
    set "TARGET_EXE=%INSTALL_DIR%\DotoriImageViewer.cmd"
)

:: 언인스톨러 생성
(
    echo @echo off
    echo chcp 65001 ^>nul
    echo title 도토리 이미지 뷰어 삭제
    echo echo 도토리 이미지 뷰어를 삭제하시겠습니까?
    echo pause
    echo [레지스트리 및 바로가기 제거 중...]
    echo reg delete "HKCU\Software\Classes\Applications\DotoriImageViewer.exe" /f 2^>nul
    echo reg delete "HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView" /f 2^>nul
    echo reg delete "HKCU\Software\Classes\DotoriImageViewer.Image" /f 2^>nul
    echo del /f /q "%AppData%\Microsoft\Windows\Start Menu\Programs\Dotori Image Viewer.lnk" 2^>nul
    echo del /f /q "%USERPROFILE%\Desktop\Dotori Image Viewer.lnk" 2^>nul
    echo rd /s /q "%INSTALL_DIR%" 2^>nul
    echo echo 도토리 이미지 뷰어가 성공적으로 제거되었습니다.
    echo pause
) > "%INSTALL_DIR%\Uninstall.bat"

echo [3/4] 윈도우 시작 메뉴 및 바탕화면 바로가기 등록 중...

:: PowerShell을 사용하여 Windows 검색 및 시작메뉴에 정식 등록되는 .lnk 생성
powershell -NoProfile -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$startMenu = [System.Environment]::GetFolderPath('StartMenu') + '\Programs\Dotori Image Viewer.lnk'; " ^
  "$sc1 = $ws.CreateShortcut($startMenu); " ^
  "$sc1.TargetPath = '%TARGET_EXE%'; " ^
  "$sc1.Description = 'Dotori Image Viewer - 도토리 이미지 뷰어'; " ^
  "$sc1.WorkingDirectory = '%INSTALL_DIR%'; " ^
  "if (Test-Path '%INSTALL_DIR%\AppIcon.ico') { $sc1.IconLocation = '%INSTALL_DIR%\AppIcon.ico,0' }; " ^
  "$sc1.Save(); " ^
  "$desktop = [System.Environment]::GetFolderPath('Desktop') + '\Dotori Image Viewer.lnk'; " ^
  "$sc2 = $ws.CreateShortcut($desktop); " ^
  "$sc2.TargetPath = '%TARGET_EXE%'; " ^
  "$sc2.Description = 'Dotori Image Viewer - 도토리 이미지 뷰어'; " ^
  "$sc2.WorkingDirectory = '%INSTALL_DIR%'; " ^
  "if (Test-Path '%INSTALL_DIR%\AppIcon.ico') { $sc2.IconLocation = '%INSTALL_DIR%\AppIcon.ico,0' }; " ^
  "$sc2.Save();"

echo [4/4] 마우스 오른쪽 클릭 메뉴 및 '연결 프로그램' 등록 중...

:: 1. 마우스 오른쪽 클릭 시 바로 나타나는 '도토리 이미지 뷰어로 보기' 컨텍스트 메뉴 등록
reg add "HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView" /ve /d "도토리 이미지 뷰어로 보기 (&D)" /f >nul
if exist "%INSTALL_DIR%\AppIcon.ico" (
    reg add "HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView" /v "Icon" /d ""%INSTALL_DIR%\AppIcon.ico"" /f >nul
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
if exist "%INSTALL_DIR%\AppIcon.ico" (
    reg add "HKCU\Software\Classes\DotoriImageViewer.Image\DefaultIcon" /ve /d ""%INSTALL_DIR%\AppIcon.ico",0" /f >nul
)
reg add "HKCU\Software\Classes\DotoriImageViewer.Image\shell\open\command" /ve /d ""%TARGET_EXE%" "%%1"" /f >nul

for %%e in (.jpg .jpeg .png .webp .gif .bmp .avif .heic) do (
    reg add "HKCU\Software\Classes\%%e\OpenWithProgids" /v "DotoriImageViewer.Image" /f >nul
)

:: 4. 윈도우 탐색기 캐시 즉시 새로고침 (SHChangeNotify 알림 전송 - 재부팅 없이 즉시 반영)
powershell -NoProfile -Command ^
  "Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class WinShell { [DllImport("shell32.dll")] public static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2); }'; [WinShell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero);"

echo.
echo ======================================================================
echo   ★ [설치 완료!] 도토리 이미지 뷰어가 정상적으로 설치되었습니다.
echo.
echo   1. 사진 파일(JPG, PNG 등)에서 [마우스 우클릭] 시:
echo      - '도토리 이미지 뷰어로 보기 (D)' 메뉴가 즉시 표시됩니다!
echo      - '연결 프로그램' 목록에도 '도토리 이미지 뷰어'가 등록되었습니다!
echo   2. 윈도우 시작 버튼(Win키)을 누르고 'dotori' 또는 '도토리'를 검색하면
echo      설치된 앱 검색 결과에 즉시 나타납니다!
echo   3. 바탕화면에 'Dotori Image Viewer' 바로가기 아이콘이 생성되었습니다.
echo   4. 프로그램 삭제는 언제든 '%INSTALL_DIR%\Uninstall.bat' 로 가능합니다.
echo ======================================================================
echo.

:: 바로 앱 실행
start "" "%TARGET_EXE%"
timeout /t 3 >nul
exit /b 0

@echo off
chcp 65001 >nul
title Dotori Image Viewer - 고객 배포용 설치 파일(Setup.exe) 자동 제작기
cd /d "%~dp0"

echo ======================================================================
echo   Dotori Image Viewer - 고객 배포용 단일 설치 EXE 파일 생성기
echo ======================================================================
echo.

:: 1. C# 프로젝트 독립형 바이너리(dist\DotoriImageViewer.exe) 존재 확인 및 빌드
if not exist "%~dp0dist\DotoriImageViewer.exe" (
    echo [1단계] 먼저 C# 독립형 실행 파일을 빌드합니다...
    call "%~dp0build_exe.bat"
)

if not exist "%~dp0dist\DotoriImageViewer.exe" (
    echo [오류] dist\DotoriImageViewer.exe 빌드가 선행되지 않았습니다.
    pause
    exit /b 1
)

echo.
echo [2단계] 일반 사용자용 'DotoriImageViewer_Setup.exe' 생성 중...

:: Inno Setup 컴파일러(ISCC.exe) 탐색
set "ISCC=C:\Program Files (x86)\Inno Setup 6\ISCC.exe"

if defined ISCC (
    echo Inno Setup 감지됨: "%ISCC%"
    "%ISCC%" "%~dp0DotoriImageViewer_Setup.iss"
    if exist "%~dp0dist\installer\DotoriImageViewer_Setup.exe" (
        echo.
        echo ======================================================================
        echo  ★ [설치 파일 생성 대성공!]
        echo  배포 파일 위치: dist\installer\DotoriImageViewer_Setup.exe
        echo ======================================================================
        echo 고객에게는 dist\installer 폴더 속 'DotoriImageViewer_Setup.exe' 파일 1개만 전달하세요!
        echo (더블클릭 시 바탕화면, 시작메뉴, 이미지 우클릭 메뉴 및 연결 프로그램 자동 등록)
        explorer "%~dp0dist\installer"
        pause
        exit /b 0
    )
)

echo.
echo [안내] Inno Setup 컴파일러가 없어 Windows 기본 내장 도구(IExpress)로 배포용 설치 파일 패키징을 진행합니다...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0인증서_및_설치EXE_생성기.ps1"

:: 배포용 distinstaller 폴더에 고객용 원클릭 자동 설치 스크립트 및 EXE 동봉 보장
if not exist "%~dp0dist\installer" mkdir "%~dp0dist\installer"
copy /y "%~dp0원클릭_앱_설치하기(Setup).bat" "%~dp0dist\installer\원클릭_설치하기(Setup).bat" >nul
copy /y "%~dp0dist\DotoriImageViewer.exe" "%~dp0dist\installer\DotoriImageViewer.exe" >nul
if exist "%~dp0DotoriView\Assets\AppIcon.ico" copy /y "%~dp0DotoriView\Assets\AppIcon.ico" "%~dp0dist\installer\AppIcon.ico" >nul

echo.
echo ======================================================================
echo  ★ [배포 패키지 구성 완료!]
echo  배포 위치: %~dp0dist\installer
echo ======================================================================
echo  1) 'DotoriImageViewer_Setup.exe' 가 생성된 경우: 이 파일 1개만 고객에게 전달
echo  2) 생성되지 않은 경우: 'dist\installer' 폴더 전체를 압축하여 전달
echo     (고객은 '원클릭_설치하기(Setup).bat'만 더블클릭하면 1초만에 자동 설치됩니다)
echo.
explorer "%~dp0dist\installer"
pause
exit /b 0

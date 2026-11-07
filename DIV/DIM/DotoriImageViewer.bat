@echo off
chcp 65001 >nul
title Dotori Image Viewer (도토리 이미지 뷰어)

:: 이미 컴파일된 C# 독립 실행 파일이 있으면 그것을 우선 실행
if exist "%~dp0dist\DotoriImageViewer.exe" (
    start "" "%~dp0dist\DotoriImageViewer.exe"
    exit /b 0
)

:: Windows 10/11 기본 내장 Edge 기반 앱 전용 모드 실행 (주소창 없는 100% 독립 데스크톱 윈도우)
set "EDGE_EXE="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "EDGE_EXE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined EDGE_EXE if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "EDGE_EXE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined EDGE_EXE if exist "%LocalAppData%\Microsoft\Edge\Application\msedge.exe" set "EDGE_EXE=%LocalAppData%\Microsoft\Edge\Application\msedge.exe"

set "APP_URL=https://ais-pre-fbisfz4md2gkpd55ugzpfz-581523881998.asia-east1.run.app"

if defined EDGE_EXE (
    start "" "%EDGE_EXE%" --app="%APP_URL%" --window-size=1280,820
    exit /b 0
)

:: Edge를 찾을 수 없는 경우 기본 브라우저로 즉시 실행
start "" "%APP_URL%"

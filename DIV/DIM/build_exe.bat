@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"
title Dotori Image Viewer - Standalone EXE Builder

echo ======================================================================
echo   Dotori Image Viewer - Standalone EXE Builder (.NET 8.0 LTS)
echo ======================================================================
echo.

:: Try modern PowerShell builder first (bypasses CMD encoding and byte-offset quirks)
where powershell >nul 2>nul
if %errorlevel% equ 0 (
    if exist "%~dp0build_exe.ps1" (
        echo [INFO] Running build via PowerShell...
        powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0build_exe.ps1"
        if !errorlevel! equ 0 exit /b 0
        echo [INFO] PowerShell exited with status !errorlevel!. Trying direct fallback...
        echo.
    )
)

:: Direct Fallback: Native dotnet publish
echo [Direct Build Mode]
set "DOTNET_CMD=dotnet"
if exist "%ProgramFiles%\dotnet\dotnet.exe" set "DOTNET_CMD=%ProgramFiles%\dotnet\dotnet.exe"
if exist "%ProgramW6432%\dotnet\dotnet.exe" set "DOTNET_CMD=%ProgramW6432%\dotnet\dotnet.exe"

echo Checking .NET SDKs...
"%DOTNET_CMD%" --list-sdks
echo.

set "PROJ_FILE="
if exist "%~dp0DotoriView\DotoriView.csproj" set "PROJ_FILE=%~dp0DotoriView\DotoriView.csproj"
if not defined PROJ_FILE if exist "%~dp0DotoriView.csproj" set "PROJ_FILE=%~dp0DotoriView.csproj"

if not defined PROJ_FILE (
    echo [ERROR] DotoriView.csproj not found.
    echo Please make sure you unzipped the ZIP archive completely before running.
    echo Current directory: %~dp0
    pause
    exit /b 1
)

echo Publishing standalone single-file EXE (dist\DotoriImageViewer.exe)...
echo Target: "%PROJ_FILE%"
echo.

"%DOTNET_CMD%" publish "%PROJ_FILE%" -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:PublishTrimmed=false -o "%~dp0dist"

if %errorlevel% neq 0 (
    echo [INFO] Self-contained mode failed. Trying framework-dependent single-file build...
    "%DOTNET_CMD%" publish "%PROJ_FILE%" -c Release -p:PublishSingleFile=true -o "%~dp0dist"
)

if %errorlevel% neq 0 (
    echo [INFO] Publish mode failed. Trying standard direct build...
    "%DOTNET_CMD%" build "%PROJ_FILE%" -c Release -o "%~dp0dist"
)

if exist "%~dp0dist\DotoriImageViewer.exe" (
    echo.
    echo ======================================================================
    echo  [BUILD SUCCESS!] dist\DotoriImageViewer.exe has been created!
    echo ======================================================================
    echo.
    echo  Distribution note:
    echo  Send [dist\DotoriImageViewer.exe] to your users.
    echo.
    explorer "%~dp0dist"
    pause
    exit /b 0
) else (
    echo.
    echo ======================================================================
    echo  [BUILD FAILED] Exit code: %errorlevel%
    echo ======================================================================
    pause
    exit /b 1
)
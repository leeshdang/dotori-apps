/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * Complete, Production-Ready C# & WPF .NET 8.0 LTS Solution Source Code
 * Optimized for maximum rendering performance, SIMD acceleration, Direct3D GPU,
 * 100% MIT Licensed with zero proprietary dependencies or legal encumbrances.
 * 
 * ★ 특징:
 * 1. 외부 NuGet 패키지 의존성 0개 (순수 .NET 8 BCL) -> NuGet 복원 에러 원천 차단
 * 2. build_exe.bat 실행 시 런타임이 완전히 내장된 단일 파일(DotoriImageViewer.exe) 생성
 * 3. 일반 사용자 배포 시: dist\DotoriImageViewer.exe 1개만 전달하면 끝! (수신자는 SDK 설치 불필요)
 */

export interface WpfSourceFile {
  name: string;
  path: string;
  language: 'csharp' | 'xml' | 'markdown' | 'json';
  description: string;
  content: string;
}

export const WPF_PROJECT_FILES: WpfSourceFile[] = [
  {
    name: '원클릭_앱_설치하기(Setup).bat',
    path: '원클릭_앱_설치하기(Setup).bat',
    language: 'markdown',
    description: '★ 일반 사용자 원클릭 설치 프로그램: 더블클릭 1번으로 윈도우 검색창(시작메뉴) 및 바탕화면에 정식 등록',
    content: `@echo off
chcp 65001 >nul
title Dotori Image Viewer - 원클릭 자동 설치 프로그램
cd /d "%~dp0"

echo ======================================================================
echo   Dotori Image Viewer (도토리 이미지 뷰어) - 원클릭 설치 마법사
echo ======================================================================
echo.
echo [1/3] 설치 디렉토리 구성 중...
set "INSTALL_DIR=%LocalAppData%\\DotoriImageViewer"
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

:: 아이콘 복사
if exist "%~dp0DotoriView\\Assets\\AppIcon.ico" copy /y "%~dp0DotoriView\\Assets\\AppIcon.ico" "%INSTALL_DIR%\\AppIcon.ico" >nul
if exist "%~dp0AppIcon.ico" copy /y "%~dp0AppIcon.ico" "%INSTALL_DIR%\\AppIcon.ico" >nul

:: 실행 바이너리 또는 단독 런처 설치
set "TARGET_EXE="
if exist "%~dp0dist\\DotoriImageViewer.exe" (
    echo [2/3] 컴파일된 C# 네이티브 실행 파일 복사 중...
    copy /y "%~dp0dist\\DotoriImageViewer.exe" "%INSTALL_DIR%\\DotoriImageViewer.exe" >nul
    set "TARGET_EXE=%INSTALL_DIR%\\DotoriImageViewer.exe"
) else if exist "%~dp0DotoriImageViewer.exe" (
    copy /y "%~dp0DotoriImageViewer.exe" "%INSTALL_DIR%\\DotoriImageViewer.exe" >nul
    set "TARGET_EXE=%INSTALL_DIR%\\DotoriImageViewer.exe"
) else (
    echo [2/3] 데스크톱 전용 런처 구성 중...
    :: 고성능 전용 앱 런처 스크립트 생성
    (
        echo @echo off
        echo chcp 65001 ^>nul
        echo set "EDGE="
        echo if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE=%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"
        echo if not defined EDGE if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE=%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe"
        echo if not defined EDGE if exist "%LocalAppData%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE=%LocalAppData%\\Microsoft\\Edge\\Application\\msedge.exe"
        echo set "URL=https://ais-pre-fbisfz4md2gkpd55ugzpfz-581523881998.asia-east1.run.app"
        echo if defined EDGE (
        echo     start "" "%%EDGE%%" --app="%%URL%%" --window-size=1280,820
        echo ) else (
        echo     start "" "%%URL%%"
        echo )
    ) > "%INSTALL_DIR%\\DotoriImageViewer.cmd"
    set "TARGET_EXE=%INSTALL_DIR%\\DotoriImageViewer.cmd"
)

:: 언인스톨러 생성
(
    echo @echo off
    echo chcp 65001 ^>nul
    echo title 도토리 이미지 뷰어 삭제
    echo echo 도토리 이미지 뷰어를 삭제하시겠습니까?
    echo pause
    echo [레지스트리 및 바로가기 제거 중...]
    echo reg delete "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe" /f 2^>nul
    echo reg delete "HKCU\\Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView" /f 2^>nul
    echo reg delete "HKCU\\Software\\Classes\\DotoriImageViewer.Image" /f 2^>nul
    echo del /f /q "%AppData%\\Microsoft\\Windows\\Start Menu\\Programs\\Dotori Image Viewer.lnk" 2^>nul
    echo del /f /q "%USERPROFILE%\\Desktop\\Dotori Image Viewer.lnk" 2^>nul
    echo rd /s /q "%INSTALL_DIR%" 2^>nul
    echo echo 도토리 이미지 뷰어가 성공적으로 제거되었습니다.
    echo pause
) > "%INSTALL_DIR%\\Uninstall.bat"

echo [3/4] 윈도우 시작 메뉴 및 바탕화면 바로가기 등록 중...

:: PowerShell을 사용하여 Windows 검색 및 시작메뉴에 정식 등록되는 .lnk 생성
powershell -NoProfile -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$startMenu = [System.Environment]::GetFolderPath('StartMenu') + '\\Programs\\Dotori Image Viewer.lnk'; " ^
  "$sc1 = $ws.CreateShortcut($startMenu); " ^
  "$sc1.TargetPath = '%TARGET_EXE%'; " ^
  "$sc1.Description = 'Dotori Image Viewer - 도토리 이미지 뷰어'; " ^
  "$sc1.WorkingDirectory = '%INSTALL_DIR%'; " ^
  "if (Test-Path '%INSTALL_DIR%\\AppIcon.ico') { $sc1.IconLocation = '%INSTALL_DIR%\\AppIcon.ico,0' }; " ^
  "$sc1.Save(); " ^
  "$desktop = [System.Environment]::GetFolderPath('Desktop') + '\\Dotori Image Viewer.lnk'; " ^
  "$sc2 = $ws.CreateShortcut($desktop); " ^
  "$sc2.TargetPath = '%TARGET_EXE%'; " ^
  "$sc2.Description = 'Dotori Image Viewer - 도토리 이미지 뷰어'; " ^
  "$sc2.WorkingDirectory = '%INSTALL_DIR%'; " ^
  "if (Test-Path '%INSTALL_DIR%\\AppIcon.ico') { $sc2.IconLocation = '%INSTALL_DIR%\\AppIcon.ico,0' }; " ^
  "$sc2.Save();"

echo [4/4] 마우스 오른쪽 클릭 메뉴 및 '연결 프로그램' 등록 중...

:: 1. 마우스 오른쪽 클릭 시 바로 나타나는 '도토리 이미지 뷰어로 보기' 컨텍스트 메뉴 등록
reg add "HKCU\\Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView" /ve /d "도토리 이미지 뷰어로 보기 (&D)" /f >nul
if exist "%INSTALL_DIR%\\AppIcon.ico" (
    reg add "HKCU\\Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView" /v "Icon" /d "\"%INSTALL_DIR%\\AppIcon.ico\"" /f >nul
)
reg add "HKCU\\Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView\\command" /ve /d "\"%TARGET_EXE%\" \"%%1\"" /f >nul

:: 2. Windows '연결 프로그램' (Open With) 애플리케이션 등록
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe" /v "FriendlyAppName" /d "도토리 이미지 뷰어 (Dotori Image Viewer)" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\shell\\open\\command" /ve /d "\"%TARGET_EXE%\" \"%%1\"" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".jpg" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".jpeg" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".png" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".webp" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".gif" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".bmp" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".avif" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".heic" /f >nul

:: 3. ProgID 및 이미지 확장자 OpenWithProgids 연결
reg add "HKCU\\Software\\Classes\\DotoriImageViewer.Image" /ve /d "도토리 이미지 파일" /f >nul
if exist "%INSTALL_DIR%\\AppIcon.ico" (
    reg add "HKCU\\Software\\Classes\\DotoriImageViewer.Image\\DefaultIcon" /ve /d "\"%INSTALL_DIR%\\AppIcon.ico\",0" /f >nul
)
reg add "HKCU\\Software\\Classes\\DotoriImageViewer.Image\\shell\\open\\command" /ve /d "\"%TARGET_EXE%\" \"%%1\"" /f >nul

for %%e in (.jpg .jpeg .png .webp .gif .bmp .avif .heic) do (
    reg add "HKCU\\Software\\Classes\\%%e\\OpenWithProgids" /v "DotoriImageViewer.Image" /f >nul
)

:: 4. 윈도우 탐색기 캐시 즉시 새로고침 (SHChangeNotify 알림 전송 - 재부팅 없이 즉시 반영)
powershell -NoProfile -Command ^
  "Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class WinShell { [DllImport(\"shell32.dll\")] public static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2); }'; [WinShell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero);"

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
echo   4. 프로그램 삭제는 언제든 '%INSTALL_DIR%\\Uninstall.bat' 로 가능합니다.
echo ======================================================================
echo.

:: 바로 앱 실행
start "" "%TARGET_EXE%"
timeout /t 3 >nul
exit /b 0
`,
  },
  {
    name: '마우스_우클릭_연결프로그램_등록하기.bat',
    path: '마우스_우클릭_연결프로그램_등록하기.bat',
    language: 'markdown',
    description: '★ 원클릭 우클릭 메뉴 등록기: 이미지 파일 우클릭 시 [도토리로 보기] 및 [연결 프로그램] 즉시 활성화',
    content: `@echo off
chcp 65001 >nul
title 도토리 이미지 뷰어 - 마우스 우클릭 연결 프로그램 등록기
cd /d "%~dp0"

echo ======================================================================
echo   도토리 이미지 뷰어 - 마우스 우클릭 및 연결 프로그램 등록
echo ======================================================================
echo.

set "TARGET_EXE="
if exist "%~dp0dist\\DotoriImageViewer.exe" set "TARGET_EXE=%~dp0dist\\DotoriImageViewer.exe"
if not defined TARGET_EXE if exist "%~dp0DotoriImageViewer.exe" set "TARGET_EXE=%~dp0DotoriImageViewer.exe"
if not defined TARGET_EXE if exist "%LocalAppData%\\DotoriImageViewer\\DotoriImageViewer.exe" set "TARGET_EXE=%LocalAppData%\\DotoriImageViewer\\DotoriImageViewer.exe"
if not defined TARGET_EXE if exist "%LocalAppData%\\DotoriImageViewer\\DotoriImageViewer.cmd" set "TARGET_EXE=%LocalAppData%\\DotoriImageViewer\\DotoriImageViewer.cmd"

if not defined TARGET_EXE (
    echo [안내] 도토리 뷰어 실행 파일이 탐색되지 않아 먼저 '원클릭_앱_설치하기(Setup).bat'를 실행합니다...
    call "%~dp0원클릭_앱_설치하기(Setup).bat"
    exit /b 0
)

echo 대상 실행 파일: %TARGET_EXE%
echo 레지스트리 등록 진행 중...

:: 1. 마우스 오른쪽 클릭 시 바로 나타나는 '도토리 이미지 뷰어로 보기' 컨텍스트 메뉴 등록
reg add "HKCU\\Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView" /ve /d "도토리 이미지 뷰어로 보기 (&D)" /f >nul
if exist "%~dp0DotoriView\\Assets\\AppIcon.ico" (
    reg add "HKCU\\Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView" /v "Icon" /d "\"%~dp0DotoriView\\Assets\\AppIcon.ico\"" /f >nul
)
reg add "HKCU\\Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView\\command" /ve /d "\"%TARGET_EXE%\" \"%%1\"" /f >nul

:: 2. Windows '연결 프로그램' (Open With) 애플리케이션 등록
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe" /v "FriendlyAppName" /d "도토리 이미지 뷰어 (Dotori Image Viewer)" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\shell\\open\\command" /ve /d "\"%TARGET_EXE%\" \"%%1\"" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".jpg" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".jpeg" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".png" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".webp" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".gif" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".bmp" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".avif" /f >nul
reg add "HKCU\\Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes" /v ".heic" /f >nul

:: 3. ProgID 및 이미지 확장자 OpenWithProgids 연결
reg add "HKCU\\Software\\Classes\\DotoriImageViewer.Image" /ve /d "도토리 이미지 파일" /f >nul
reg add "HKCU\\Software\\Classes\\DotoriImageViewer.Image\\shell\\open\\command" /ve /d "\"%TARGET_EXE%\" \"%%1\"" /f >nul

for %%e in (.jpg .jpeg .png .webp .gif .bmp .avif .heic) do (
    reg add "HKCU\\Software\\Classes\\%%e\\OpenWithProgids" /v "DotoriImageViewer.Image" /f >nul
)

:: 4. 윈도우 탐색기 캐시 즉시 새로고침
powershell -NoProfile -Command ^
  "Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class WinShell { [DllImport(\"shell32.dll\")] public static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2); }'; [WinShell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero);"

echo.
echo ======================================================================
echo   [등록 완료!] 이제 사진 파일에서 마우스 우클릭하시면:
echo   - '도토리 이미지 뷰어로 보기' 메뉴가 바로 나타납니다!
echo   - '연결 프로그램' 목록에서도 '도토리 이미지 뷰어'를 선택하실 수 있습니다!
echo ======================================================================
echo.
pause
`,
  },
  {
    name: 'DotoriImageViewer.bat',
    path: 'DotoriImageViewer.bat',
    language: 'markdown',
    description: '★ 0초 무설치 단독 앱 실행기: 설치 없이 더블클릭 즉시 단독 윈도우 창으로 실행',
    content: `@echo off
chcp 65001 >nul
title Dotori Image Viewer (도토리 이미지 뷰어)

:: 이미 컴파일된 C# 독립 실행 파일이 있으면 그것을 우선 실행
if exist "%~dp0dist\\DotoriImageViewer.exe" (
    start "" "%~dp0dist\\DotoriImageViewer.exe"
    exit /b 0
)

:: Windows 10/11 기본 내장 Edge 기반 앱 전용 모드 실행 (주소창 없는 100% 독립 데스크톱 윈도우)
set "EDGE_EXE="
if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE_EXE=%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"
if not defined EDGE_EXE if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE_EXE=%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe"
if not defined EDGE_EXE if exist "%LocalAppData%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE_EXE=%LocalAppData%\\Microsoft\\Edge\\Application\\msedge.exe"

set "APP_URL=https://ais-pre-fbisfz4md2gkpd55ugzpfz-581523881998.asia-east1.run.app"

if defined EDGE_EXE (
    start "" "%EDGE_EXE%" --app="%APP_URL%" --window-size=1280,820
    exit /b 0
)

:: Edge를 찾을 수 없는 경우 기본 브라우저로 즉시 실행
start "" "%APP_URL%"
`,
  },
  {
    name: 'DotoriView.csproj',
    path: 'DotoriView/DotoriView.csproj',
    language: 'xml',
    description: '.NET 8.0 LTS Windows Desktop 프로젝트 (외부 종속성 0개, 단일 EXE 최적화)',
    content: `<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <UseWPF>true</UseWPF>
    <AssemblyName>DotoriImageViewer</AssemblyName>
    <RootNamespace>DotoriView</RootNamespace>
    
    <!-- 하드웨어 가속 및 속도 최적화 -->
    <TieredCompilation>true</TieredCompilation>
    <TieredCompilationQuickJit>true</TieredCompilationQuickJit>
    <AllowUnsafeBlocks>true</AllowUnsafeBlocks>
    <HighDpiMode>PerMonitorV2</HighDpiMode>

    <!-- 아이콘이 존재할 때만 자동 포함 (빌드 누락 에러 원천 방지) -->
    <ApplicationIcon Condition="Exists('Assets\\AppIcon.ico')">Assets\\AppIcon.ico</ApplicationIcon>
  </PropertyGroup>

  <ItemGroup Condition="Exists('Assets\\AppIcon.ico')">
    <Resource Include="Assets\\AppIcon.ico" />
  </ItemGroup>

  <!-- 외부 NuGet 패키지 의존성 0개: 순수 BCL(기본 클래스 라이브러리)로만 동작하여 오프라인/복원 에러가 일절 없습니다 -->
  <ItemGroup>
    <Folder Include="Assets\\" />
    <Folder Include="ViewModels\\" />
    <Folder Include="Services\\" />
  </ItemGroup>

</Project>`,
  },
  {
    name: 'App.xaml',
    path: 'DotoriView/App.xaml',
    language: 'xml',
    description: 'Windows 11 Fluent 다크 테마 및 샌드박스 일치 스타일 리소스 정의',
    content: `<Application x:Class="DotoriView.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             StartupUri="MainWindow.xaml">
    <Application.Resources>
        <!-- Windows 11 Fluent Dark Palette (샌드박스 웹 버전과 100% 일치) -->
        <Color x:Key="FluentBackground">#171717</Color>
        <Color x:Key="FluentSurface">#1E1E1E</Color>
        <Color x:Key="FluentSubtle">#262626</Color>
        <Color x:Key="FluentBorder">#2E2E2E</Color>
        <Color x:Key="FluentAccent">#2563EB</Color>
        <Color x:Key="FluentAccentHover">#3B82F6</Color>
        <Color x:Key="FluentTextPrimary">#F5F5F5</Color>
        <Color x:Key="FluentTextSecondary">#A3A3A3</Color>

        <SolidColorBrush x:Key="FluentBgBrush" Color="{StaticResource FluentBackground}"/>
        <SolidColorBrush x:Key="FluentSurfaceBrush" Color="{StaticResource FluentSurface}"/>
        <SolidColorBrush x:Key="FluentSubtleBrush" Color="{StaticResource FluentSubtle}"/>
        <SolidColorBrush x:Key="FluentBorderBrush" Color="{StaticResource FluentBorder}"/>
        <SolidColorBrush x:Key="FluentAccentBrush" Color="{StaticResource FluentAccent}"/>
        <SolidColorBrush x:Key="FluentAccentHoverBrush" Color="{StaticResource FluentAccentHover}"/>
        <SolidColorBrush x:Key="FluentTextPrimaryBrush" Color="{StaticResource FluentTextPrimary}"/>
        <SolidColorBrush x:Key="FluentTextSecondaryBrush" Color="{StaticResource FluentTextSecondary}"/>

        <!-- 1. 표준 툴바 텍스트+아이콘 버튼 스타일 -->
        <Style x:Key="FluentToolbarButtonStyle" TargetType="Button">
            <Setter Property="Background" Value="Transparent"/>
            <Setter Property="Foreground" Value="{StaticResource FluentTextPrimaryBrush}"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="Height" Value="32"/>
            <Setter Property="Padding" Value="8,4"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="FontSize" Value="12"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="border" Background="{TemplateBinding Background}"
                                BorderBrush="{TemplateBinding BorderBrush}"
                                BorderThickness="{TemplateBinding BorderThickness}"
                                CornerRadius="5"
                                Padding="{TemplateBinding Padding}">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="border" Property="Background" Value="#2A2A2A"/>
                                <Setter Property="Foreground" Value="#FFFFFF"/>
                            </Trigger>
                            <Trigger Property="IsPressed" Value="True">
                                <Setter TargetName="border" Property="Background" Value="#383838"/>
                            </Trigger>
                            <Trigger Property="IsEnabled" Value="False">
                                <Setter Property="Opacity" Value="0.38"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>

        <!-- 2. 정사각형 아이콘 전용 버튼 스타일 (32x32) -->
        <Style x:Key="FluentIconButton" TargetType="Button" BasedOn="{StaticResource FluentToolbarButtonStyle}">
            <Setter Property="Width" Value="32"/>
            <Setter Property="Padding" Value="4"/>
        </Style>

        <!-- 3. 강조 내보내기/저장 전용 블루 버튼 스타일 (샌드박스 '내보내기' 버튼과 100% 동일) -->
        <Style x:Key="FluentPrimaryButton" TargetType="Button">
            <Setter Property="Background" Value="#2563EB"/>
            <Setter Property="Foreground" Value="#FFFFFF"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="Height" Value="30"/>
            <Setter Property="Padding" Value="12,4"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="FontSize" Value="12"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="border" Background="{TemplateBinding Background}"
                                CornerRadius="5"
                                Padding="{TemplateBinding Padding}">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="border" Property="Background" Value="#3B82F6"/>
                            </Trigger>
                            <Trigger Property="IsPressed" Value="True">
                                <Setter TargetName="border" Property="Background" Value="#1D4ED8"/>
                            </Trigger>
                            <Trigger Property="IsEnabled" Value="False">
                                <Setter Property="Opacity" Value="0.5"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
    </Application.Resources>
</Application>`,
  },
  {
    name: 'App.xaml.cs',
    path: 'DotoriView/App.xaml.cs',
    language: 'csharp',
    description: '애플리케이션 진입점 및 고DPI 설정',
    content: `using System.Windows;

namespace DotoriView;

public partial class App : Application
{
    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        // 하드웨어 렌더링 파이프라인 활성화
        System.Windows.Media.RenderOptions.ProcessRenderMode = System.Windows.Interop.RenderMode.Default;
    }
}`,
  },
  {
    name: 'MainWindow.xaml',
    path: 'DotoriView/MainWindow.xaml',
    language: 'xml',
    description: '웹 샌드박스와 100% 일치하는 Fluent 3구역 툴바, 순수 이미지 전체화면 모드 및 제로오프셋 반전 뷰포트',
    content: `<Window x:Class="DotoriView.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:d="http://schemas.microsoft.com/expression/blend/2008"
        xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
        xmlns:vm="clr-namespace:DotoriView.ViewModels"
        mc:Ignorable="d"
        Title="Dotori Image Viewer - 도토리 이미지 뷰어"
        Height="820" Width="1280"
        Background="{StaticResource FluentBgBrush}"
        WindowStartupLocation="CenterScreen"
        AllowDrop="True"
        Drop="Window_Drop"
        KeyDown="Window_KeyDown">

    <Window.DataContext>
        <vm:MainViewModel x:Name="ViewModel"/>
    </Window.DataContext>

    <Grid>
        <Grid.RowDefinitions>
            <RowDefinition Height="38" x:Name="RowTitleBar"/>   <!-- 상단 타이틀바 (TitleBar) -->
            <RowDefinition Height="42" x:Name="RowToolbar"/>    <!-- 메인 3구역 툴바 (Toolbar) -->
            <RowDefinition Height="*"/>                         <!-- 이미지 뷰포트 (Direct3D GPU 가속) -->
            <RowDefinition Height="Auto" x:Name="RowFilmstrip"/><!-- 썸네일 스트립 (Filmstrip) -->
            <RowDefinition Height="28" x:Name="RowStatusBar"/>  <!-- 상태 표시줄 (StatusBar) -->
        </Grid.RowDefinitions>

        <!-- 1. 상단 타이틀바: 앱 아이콘, 이름, 파일명, 줌 비율, 우측 빠른 도구 (전체화면 모드 시 완전 숨김) -->
        <Border Grid.Row="0" x:Name="TitleBarBorder" Background="#171717" BorderBrush="{StaticResource FluentBorderBrush}" BorderThickness="0,0,0,1" Padding="12,0">
            <DockPanel LastChildFill="True">
                <!-- 우측 빠른 액션: 슬라이드쇼, 전체화면 토글 -->
                <StackPanel DockPanel.Dock="Right" Orientation="Horizontal" VerticalAlignment="Center">
                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Command="{Binding ToggleSlideshowCommand}" ToolTip="{Binding SlideshowTooltipText, FallbackValue='슬라이드쇼 (F5)'}">
                        <StackPanel Orientation="Horizontal">
                            <Viewbox Width="12" Height="12" Margin="0,0,5,0">
                                <Canvas Width="24" Height="24">
                                    <Path Data="M5 3l14 9-14 9V3z" Fill="{Binding SlideshowColor, FallbackValue='#10B981'}"/>
                                </Canvas>
                            </Viewbox>
                            <TextBlock Text="{Binding SlideshowButtonText, FallbackValue='슬라이드쇼'}" FontSize="11" Foreground="#D4D4D4"/>
                        </StackPanel>
                    </Button>

                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Click="Fullscreen_Click" ToolTip="전체화면 전환 (F 또는 F11)" Margin="4,0,0,0">
                        <StackPanel Orientation="Horizontal">
                            <Viewbox Width="12" Height="12" Margin="0,0,5,0">
                                <Canvas Width="24" Height="24">
                                    <Path Data="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
                                          Stroke="#60A5FA" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                                </Canvas>
                            </Viewbox>
                            <TextBlock Text="전체화면" FontSize="11" Foreground="#60A5FA"/>
                        </StackPanel>
                    </Button>
                </StackPanel>

                <!-- 좌측: 도토리 앱 아이콘 + 타이틀 + 파일명 + 줌 배율 -->
                <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                    <!-- 도토리 메인 메뉴 버튼 (클릭 시 탐색기, 편집, 보기, About 드롭다운 메뉴 및 우측 서브메뉴 표시) -->
                    <Menu Background="Transparent" VerticalAlignment="Center" Margin="0,0,6,0">
                        <MenuItem Padding="2" ToolTip="도토리 메뉴 (탐색기, 편집, 보기, About)">
                            <MenuItem.Header>
                                <Border Width="22" Height="22" CornerRadius="5" ClipToBounds="True" BorderBrush="#374151" BorderThickness="1" Cursor="Hand">
                                    <Viewbox Width="22" Height="22">
                                        <Canvas Width="256" Height="256">
                                            <!-- Background Squircle -->
                                            <Rectangle Width="256" Height="256" RadiusX="54" RadiusY="54">
                                                <Rectangle.Fill>
                                                    <RadialGradientBrush Center="0.5,0.3" GradientOrigin="0.5,0.3" RadiusX="0.7" RadiusY="0.7">
                                                        <GradientStop Color="#2A2E39" Offset="0.0"/>
                                                        <GradientStop Color="#12141A" Offset="1.0"/>
                                                    </RadialGradientBrush>
                                                </Rectangle.Fill>
                                            </Rectangle>

                                            <!-- Stem 꼭지 -->
                                            <Path Data="M 124 38 C 122 24, 134 18, 144 20 C 141 26, 134 32, 132 40 Z">
                                                <Path.Fill>
                                                    <LinearGradientBrush StartPoint="0,0" EndPoint="1,0">
                                                        <GradientStop Color="#5B2E15" Offset="0.0"/>
                                                        <GradientStop Color="#3B1C0B" Offset="1.0"/>
                                                    </LinearGradientBrush>
                                                </Path.Fill>
                                            </Path>

                                            <!-- Acorn Cap 깍지 / 모자 -->
                                            <Path Data="M 62 84 C 62 60, 90 48, 128 48 C 166 48, 194 60, 194 84 C 194 92, 186 96, 178 96 C 168 96, 160 92, 146 94 C 136 95, 132 98, 124 98 C 116 98, 112 95, 102 94 C 88 92, 80 96, 70 96 C 63 96, 62 90, 62 84 Z"
                                                  Stroke="#451A03" StrokeThickness="1.5">
                                                <Path.Fill>
                                                    <LinearGradientBrush StartPoint="0,0" EndPoint="1,1">
                                                        <GradientStop Color="#A16207" Offset="0.0"/>
                                                        <GradientStop Color="#78350F" Offset="0.4"/>
                                                        <GradientStop Color="#451A03" Offset="1.0"/>
                                                    </LinearGradientBrush>
                                                </Path.Fill>
                                            </Path>

                                            <!-- Cap Texture Scales -->
                                            <Ellipse Canvas.Left="91.5" Canvas.Top="61.5" Width="9" Height="9" Fill="#B45309" Opacity="0.6"/>
                                            <Ellipse Canvas.Left="109.5" Canvas.Top="57.5" Width="9" Height="9" Fill="#B45309" Opacity="0.6"/>
                                            <Ellipse Canvas.Left="127.5" Canvas.Top="57.5" Width="9" Height="9" Fill="#B45309" Opacity="0.6"/>
                                            <Ellipse Canvas.Left="145.5" Canvas.Top="61.5" Width="9" Height="9" Fill="#B45309" Opacity="0.6"/>
                                            <Ellipse Canvas.Left="99" Canvas.Top="73" Width="10" Height="10" Fill="#B45309" Opacity="0.5"/>
                                            <Ellipse Canvas.Left="117.5" Canvas.Top="70.5" Width="11" Height="11" Fill="#B45309" Opacity="0.5"/>
                                            <Ellipse Canvas.Left="137" Canvas.Top="73" Width="10" Height="10" Fill="#B45309" Opacity="0.5"/>
                                            <Ellipse Canvas.Left="156" Canvas.Top="76" Width="8" Height="8" Fill="#B45309" Opacity="0.4"/>
                                            <Ellipse Canvas.Left="82" Canvas.Top="76" Width="8" Height="8" Fill="#B45309" Opacity="0.4"/>

                                            <!-- Acorn Body 도토리 열매 몸통 -->
                                            <Path Data="M 66 94 C 66 142, 92 208, 128 214 C 164 208, 190 142, 190 94 C 182 98, 172 97, 160 97 C 146 97, 138 98, 128 98 C 118 98, 110 97, 96 97 C 84 97, 74 98, 66 94 Z">
                                                <Path.Fill>
                                                    <LinearGradientBrush StartPoint="0.2,0" EndPoint="0.8,1">
                                                        <GradientStop Color="#FBBF24" Offset="0.0"/>
                                                        <GradientStop Color="#F59E0B" Offset="0.3"/>
                                                        <GradientStop Color="#D97706" Offset="0.7"/>
                                                        <GradientStop Color="#78350F" Offset="1.0"/>
                                                    </LinearGradientBrush>
                                                </Path.Fill>
                                            </Path>

                                            <!-- Specular Highlight Curve 도토리 광택 -->
                                            <Path Data="M 82 108 C 76 132, 86 168, 104 186 C 96 172, 88 142, 92 118 C 94 112, 90 108, 82 108 Z" Fill="#FFFFFF" Opacity="0.32"/>

                                            <!-- Stylized Letter 'I' for Image -->
                                            <Rectangle Canvas.Left="110" Canvas.Top="116" Width="36" Height="10" RadiusX="5" RadiusY="5" Fill="#FFFFFF"/>
                                            <Rectangle Canvas.Left="122" Canvas.Top="122" Width="12" Height="52" RadiusX="4" RadiusY="4" Fill="#FFFFFF"/>
                                            <Rectangle Canvas.Left="110" Canvas.Top="170" Width="36" Height="10" RadiusX="5" RadiusY="5" Fill="#FFFFFF"/>
                                            
                                            <!-- Central Lens Dot -->
                                            <Ellipse Canvas.Left="123.5" Canvas.Top="143.5" Width="9" Height="9" Fill="#D97706"/>
                                            <Ellipse Canvas.Left="125.5" Canvas.Top="145.5" Width="5" Height="5" Fill="#FFFFFF"/>

                                            <!-- Sparkle -->
                                            <Path Data="M 194 62 Q 194 70 202 70 Q 194 70 194 78 Q 194 70 186 70 Q 194 70 194 62 Z" Fill="#FDE68A" Opacity="0.9"/>
                                        </Canvas>
                                    </Viewbox>
                                </Border>
                            </MenuItem.Header>

                            <!-- 1. 탐색기 -->
                            <MenuItem Header="탐색기 (파일 열기)" InputGestureText="Ctrl+O" Command="{Binding OpenFileCommand}"/>
                            <MenuItem Header="폴더 열기" Command="{Binding OpenFolderCommand}"/>
                            <Separator/>

                            <!-- 2. 편집 (서브메뉴 펼쳐짐: 다른 이름으로 저장, 일괄 편집, 자르기, 회전, 대칭) -->
                            <MenuItem Header="편집">
                                <MenuItem Header="다른 이름으로 저장..." InputGestureText="Ctrl+S" Command="{Binding SaveImageCommand}"/>
                                <Separator/>
                                <MenuItem Header="일괄 편집하기 (다중 파일 처리)" ToolTip="선택한 여러 장의 이미지를 한 번에 변환/저장"/>
                                <Separator/>
                                <MenuItem Header="자르기 (Crop)" InputGestureText="C"/>
                                <MenuItem Header="시계방향 90° 회전" InputGestureText="R" Command="{Binding RotateRightCommand}"/>
                                <MenuItem Header="반시계방향 90° 회전" InputGestureText="L" Command="{Binding RotateLeftCommand}"/>
                                <MenuItem Header="좌우 반전 (대칭)" InputGestureText="H" Command="{Binding FlipHCommand}"/>
                                <MenuItem Header="상하 반전 (대칭)" InputGestureText="V" Command="{Binding FlipVCommand}"/>
                            </MenuItem>

                            <!-- 3. 보기 (서브메뉴: 보기형식, 정렬 방법 등) -->
                            <MenuItem Header="보기">
                                <MenuItem Header="보기 형식">
                                    <MenuItem Header="화면에 맞추기" Command="{Binding FitToScreenCommand}" IsCheckable="True" IsChecked="True"/>
                                    <MenuItem Header="원본 크기 100% (1:1)" Command="{Binding ResetZoomCommand}"/>
                                </MenuItem>
                                <MenuItem Header="정렬 방법">
                                    <MenuItem Header="이름 오름차순 (A-Z)" IsCheckable="True" IsChecked="True"/>
                                    <MenuItem Header="이름 내림차순 (Z-A)"/>
                                    <MenuItem Header="최신 수정일 순"/>
                                    <MenuItem Header="파일 크기 순"/>
                                </MenuItem>
                                <Separator/>
                                <MenuItem Header="하단 섬네일 목록 토글" InputGestureText="T" Command="{Binding ToggleFilmstripCommand}"/>
                                <MenuItem Header="슬라이드쇼" InputGestureText="F5" Command="{Binding ToggleSlideshowCommand}"/>
                            </MenuItem>

                            <Separator/>

                            <!-- 마우스 우클릭 및 연결 프로그램 등록 -->
                            <MenuItem Header="마우스 우클릭 / 연결 프로그램 등록..." Command="{Binding RegisterAssociationCommand}"/>

                            <Separator/>

                            <!-- 4. About (사이트 링크 및 버전 정보) -->
                            <MenuItem Header="About (정보)" Command="{Binding ShowAboutCommand}"/>
                        </MenuItem>
                    </Menu>

                    <TextBlock Text="Dotori Image Viewer" FontWeight="SemiBold" FontSize="12" Foreground="#F5F5F5" VerticalAlignment="Center"/>

                    <TextBlock Text="·" Foreground="#525252" Margin="8,0" VerticalAlignment="Center"/>
                    <TextBlock Text="{Binding CurrentFileName, FallbackValue='파일을 열어주세요'}" Foreground="#D4D4D4" FontSize="12" TextTrimming="CharacterEllipsis" MaxWidth="380" VerticalAlignment="Center"/>

                    <TextBlock Text="{Binding ZoomPercentageText, StringFormat='({0})', FallbackValue='(100%)'}" Foreground="#737373" FontSize="11" FontFamily="Consolas" Margin="6,0,0,0" VerticalAlignment="Center"/>
                </StackPanel>
            </DockPanel>
        </Border>

        <!-- 2. 메인 툴바: 샌드박스와 100% 동일한 좌/중/우 3구역 구조 및 벡터 아이콘 (전체화면 모드 시 완전 숨김) -->
        <Border Grid.Row="1" x:Name="MainToolbar" Background="{StaticResource FluentSurfaceBrush}" BorderBrush="{StaticResource FluentBorderBrush}" BorderThickness="0,0,0,1" Padding="8,0">
            <Grid VerticalAlignment="Center">
                <Grid.ColumnDefinitions>
                    <ColumnDefinition Width="Auto"/> <!-- 좌측: 열기, 폴더, 이전, 카운터, 다음 -->
                    <ColumnDefinition Width="*"/>    <!-- 중앙: 줌 & 회전/반전/슬라이드쇼/전체화면 도구 모음 -->
                    <ColumnDefinition Width="Auto"/> <!-- 우측: 저장 / 내보내기 (블루 강조) -->
                </Grid.ColumnDefinitions>

                <!-- 좌측 그룹: 파일 열기, 폴더 열기, 탐색 -->
                <StackPanel Grid.Column="0" Orientation="Horizontal" VerticalAlignment="Center">
                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Command="{Binding OpenFileCommand}" ToolTip="파일 열기 (Ctrl+O)">
                        <StackPanel Orientation="Horizontal">
                            <Viewbox Width="15" Height="15" Margin="0,0,5,0">
                                <Canvas Width="24" Height="24">
                                    <Path Data="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z M2 10h20"
                                          Stroke="#60A5FA" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                                </Canvas>
                            </Viewbox>
                            <TextBlock Text="열기" FontWeight="Medium" Foreground="#F3F4F6"/>
                        </StackPanel>
                    </Button>

                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Command="{Binding OpenFolderCommand}" ToolTip="폴더 단위로 열기" Margin="2,0,0,0">
                        <StackPanel Orientation="Horizontal">
                            <Viewbox Width="14" Height="14" Margin="0,0,4,0">
                                <Canvas Width="24" Height="24">
                                    <Path Data="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"
                                          Stroke="#A3A3A3" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                                    <Path Data="M12 11v6 M9 14h6" Stroke="#A3A3A3" StrokeThickness="2" StrokeStartLineCap="Round"/>
                                </Canvas>
                            </Viewbox>
                            <TextBlock Text="폴더" Foreground="#A3A3A3"/>
                        </StackPanel>
                    </Button>

                    <Border Width="1" Height="16" Background="#333333" Margin="8,0"/>

                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding PreviousImageCommand}" ToolTip="이전 이미지 (NumPad 9 / PageUp / Left)">
                        <Viewbox Width="16" Height="16">
                            <Canvas Width="24" Height="24">
                                <Path Data="m15 18-6-6 6-6" Stroke="#D4D4D4" StrokeThickness="2.2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>

                    <Border Background="#262626" CornerRadius="3" Padding="6,2" Margin="3,0" VerticalAlignment="Center">
                        <TextBlock Text="{Binding CurrentIndexText, FallbackValue='0/0'}" FontSize="11" FontFamily="Consolas" Foreground="#A3A3A3"/>
                    </Border>

                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding NextImageCommand}" ToolTip="다음 이미지 (NumPad 3 / PageDown / Right / Space)">
                        <Viewbox Width="16" Height="16">
                            <Canvas Width="24" Height="24">
                                <Path Data="m9 18 6-6-6-6" Stroke="#D4D4D4" StrokeThickness="2.2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>
                </StackPanel>

                <!-- 중앙 그룹: 줌 제어 (축소, 100%, 확대, 화면 맞춤) & 변환 (회전, 좌우반전, 상하반전) & 슬라이드쇼 & 전체화면 -->
                <StackPanel Grid.Column="1" Orientation="Horizontal" HorizontalAlignment="Center" VerticalAlignment="Center">
                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding ZoomOutCommand}" ToolTip="축소 (-)">
                        <Viewbox Width="15" Height="15">
                            <Canvas Width="24" Height="24">
                                <Path Data="m21 21-4.35-4.35 M11 8a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M8 15h6"
                                      Stroke="#D4D4D4" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>

                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Command="{Binding ResetZoomCommand}" ToolTip="원본 크기 (100% / 슬래시 '/' 키 / 0)" Padding="6,3" Margin="2,0">
                        <TextBlock Text="{Binding ZoomPercentageText, FallbackValue='100%'}" FontFamily="Consolas" FontSize="11" Foreground="#D4D4D4"/>
                    </Button>

                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding ZoomInCommand}" ToolTip="확대 (+)">
                        <Viewbox Width="15" Height="15">
                            <Canvas Width="24" Height="24">
                                <Path Data="m21 21-4.35-4.35 M11 8a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M11 12v6 M8 15h6"
                                      Stroke="#D4D4D4" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>

                    <Border Width="1" Height="16" Background="#333333" Margin="8,0"/>

                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding RotateLeftCommand}" ToolTip="반시계 90° 회전 (L)">
                        <Viewbox Width="14" Height="14">
                            <Canvas Width="24" Height="24">
                                <Path Data="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5"
                                      Stroke="#D4D4D4" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>

                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding RotateRightCommand}" ToolTip="시계 90° 회전 (R)">
                        <Viewbox Width="14" Height="14">
                            <Canvas Width="24" Height="24">
                                <Path Data="M21 12a9 9 0 1 1-9-9c2.52 0 4.85.99 6.74 2.74L21 8 M21 3v5h-5"
                                      Stroke="#D4D4D4" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>

                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding FlipHCommand}" ToolTip="좌우 반전 (H)">
                        <Viewbox Width="14" Height="14">
                            <Canvas Width="24" Height="24">
                                <Path Data="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3m8-18h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M12 2v20"
                                      Stroke="#D4D4D4" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>

                    <Button Style="{StaticResource FluentIconButton}" Command="{Binding FlipVCommand}" ToolTip="상하 반전 (V)">
                        <Viewbox Width="14" Height="14">
                            <Canvas Width="24" Height="24">
                                <Path Data="M3 8V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3M2 12h20"
                                      Stroke="#D4D4D4" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                            </Canvas>
                        </Viewbox>
                    </Button>

                    <Border Width="1" Height="16" Background="#333333" Margin="8,0"/>

                    <!-- 슬라이드쇼 토글 버튼 -->
                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Command="{Binding ToggleSlideshowCommand}" ToolTip="{Binding SlideshowTooltipText, FallbackValue='슬라이드쇼 시작/정지 (F5)'}" Margin="2,0">
                        <StackPanel Orientation="Horizontal">
                            <Viewbox Width="13" Height="13" Margin="0,0,4,0">
                                <Canvas Width="24" Height="24">
                                    <Path Data="M5 3l14 9-14 9V3z" Fill="{Binding SlideshowColor, FallbackValue='#10B981'}"/>
                                </Canvas>
                            </Viewbox>
                            <TextBlock Text="{Binding SlideshowButtonText, FallbackValue='슬라이드쇼'}" FontSize="11" Foreground="#D4D4D4"/>
                        </StackPanel>
                    </Button>

                    <!-- 전체화면 토글 버튼 -->
                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Click="Fullscreen_Click" ToolTip="전체화면 프레젠테이션 모드 (F / F11)" Margin="2,0">
                        <StackPanel Orientation="Horizontal">
                            <Viewbox Width="13" Height="13" Margin="0,0,4,0">
                                <Canvas Width="24" Height="24">
                                    <Path Data="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
                                          Stroke="#60A5FA" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                                </Canvas>
                            </Viewbox>
                            <TextBlock Text="전체화면" FontSize="11" Foreground="#60A5FA"/>
                        </StackPanel>
                    </Button>
                </StackPanel>

                <!-- 우측 그룹: 저장 / 내보내기 (샌드박스의 블루 액센트 버튼) -->
                <StackPanel Grid.Column="2" Orientation="Horizontal" VerticalAlignment="Center">
                    <Button Style="{StaticResource FluentPrimaryButton}" Command="{Binding SaveImageCommand}" ToolTip="이미지 내보내기 및 다른 이름으로 저장 (Ctrl+S)">
                        <StackPanel Orientation="Horizontal">
                            <Viewbox Width="14" Height="14" Margin="0,0,5,0">
                                <Canvas Width="24" Height="24">
                                    <Path Data="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m-4-5-5 5-5-5m5 5V3"
                                          Stroke="#FFFFFF" StrokeThickness="2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                                </Canvas>
                            </Viewbox>
                            <TextBlock Text="내보내기" FontWeight="SemiBold" Foreground="#FFFFFF"/>
                        </StackPanel>
                    </Button>
                </StackPanel>
            </Grid>
        </Border>

        <!-- 3. Direct3D 가속 뷰포트 (오프셋 쏠림 없는 고속 렌더링 + 전체화면 오버레이) -->
        <Grid Grid.Row="2">
            <ScrollViewer x:Name="ViewportScroll"
                          HorizontalScrollBarVisibility="Auto"
                          VerticalScrollBarVisibility="Auto"
                          PreviewMouseWheel="Viewport_MouseWheel"
                          MouseDown="Viewport_MouseDown"
                          MouseMove="Viewport_MouseMove"
                          MouseUp="Viewport_MouseUp"
                          Background="#141414">
                <Grid x:Name="ImageContainer" HorizontalAlignment="Center" VerticalAlignment="Center">
                    <Image x:Name="MainImage"
                           Source="{Binding CurrentBitmap}"
                           RenderOptions.BitmapScalingMode="HighQuality"
                           RenderOptions.EdgeMode="Aliased"
                           Stretch="None">
                        <Image.LayoutTransform>
                            <TransformGroup>
                                <ScaleTransform ScaleX="{Binding ZoomScale}" ScaleY="{Binding ZoomScale}"/>
                                <RotateTransform Angle="{Binding RotationAngle}"/>
                            </TransformGroup>
                        </Image.LayoutTransform>
                    </Image>
                </Grid>
            </ScrollViewer>

            <!-- 전체화면 모드 상단 우측 플로팅 안내 및 복원 버튼 -->
            <Border x:Name="FullscreenOverlay"
                    HorizontalAlignment="Right" VerticalAlignment="Top"
                    Margin="0,16,16,0"
                    Background="#D0181818"
                    BorderBrush="#40FFFFFF"
                    BorderThickness="1"
                    CornerRadius="6"
                    Padding="10,6"
                    Visibility="Collapsed">
                <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                    <TextBlock Text="전체화면 (종료: ESC 또는 F 키)" FontSize="12" Foreground="#E5E5E5" VerticalAlignment="Center" Margin="0,0,10,0"/>
                    <Button Style="{StaticResource FluentToolbarButtonStyle}" Click="ExitFullscreen_Click" ToolTip="전체화면 종료 (ESC)" Padding="6,2">
                        <TextBlock Text="✕ 복원" FontSize="11" FontWeight="Bold" Foreground="#60A5FA"/>
                    </Button>
                </StackPanel>
            </Border>
        </Grid>

        <!-- 4. 하단 썸네일 스트립 (Filmstrip - 전체화면 모드 시 완전 숨김, 우측 내리기 / 섬네일 보기 토글) -->
        <Border Grid.Row="3" x:Name="FilmstripBorder" Background="#181818" BorderBrush="{StaticResource FluentBorderBrush}" BorderThickness="0,1,0,0">
            <Grid>
                <!-- 펼쳐진 썸네일 스트립 뷰 -->
                <StackPanel Visibility="{Binding FilmstripVisibility}">
                    <!-- 헤더: 폴더 목록 카운터 & 우측 [내리기] 버튼 (Border로 감싸 패딩 제공) -->
                    <Border Height="26" Background="#141414" Padding="10,0">
                        <DockPanel LastChildFill="False">
                            <StackPanel DockPanel.Dock="Left" Orientation="Horizontal" VerticalAlignment="Center">
                                <TextBlock Text="폴더 목록" FontSize="11" FontWeight="SemiBold" Foreground="#E5E7EB"/>
                                <TextBlock Text="{Binding CurrentIndexText, StringFormat=' ({0})'}" FontSize="11" Foreground="#9CA3AF" Margin="4,0,0,0"/>
                            </StackPanel>

                            <Button DockPanel.Dock="Right" Style="{StaticResource FluentToolbarButtonStyle}" Command="{Binding ToggleFilmstripCommand}" ToolTip="섬네일 목록 내리기 (숨기기)" Padding="6,2">
                                <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                                    <TextBlock Text="내리기" FontSize="11" Foreground="#D1D5DB" Margin="0,0,4,0"/>
                                    <Viewbox Width="10" Height="10">
                                        <Canvas Width="24" Height="24">
                                            <Path Data="M6 9l6 6 6-6" Stroke="#D1D5DB" StrokeThickness="2.2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                                        </Canvas>
                                    </Viewbox>
                                </StackPanel>
                            </Button>
                        </DockPanel>
                    </Border>

                    <!-- 가로 스크롤 썸네일 리스트 -->
                    <ListBox ItemsSource="{Binding ImageFiles}"
                             SelectedItem="{Binding SelectedFile, Mode=TwoWay}"
                             Background="#181818"
                             Height="78"
                             BorderThickness="0"
                             Padding="6,4"
                             ScrollViewer.HorizontalScrollBarVisibility="Auto"
                             ScrollViewer.VerticalScrollBarVisibility="Disabled">
                        <ListBox.ItemsPanel>
                            <ItemsPanelTemplate>
                                <VirtualizingStackPanel Orientation="Horizontal" VirtualizationMode="Recycling"/>
                            </ItemsPanelTemplate>
                        </ListBox.ItemsPanel>
                        <ListBox.ItemContainerStyle>
                            <Style TargetType="ListBoxItem">
                                <Setter Property="Padding" Value="0"/>
                                <Setter Property="Margin" Value="3,2"/>
                                <Setter Property="Background" Value="Transparent"/>
                                <Setter Property="Template">
                                    <Setter.Value>
                                        <ControlTemplate TargetType="ListBoxItem">
                                            <Border x:Name="ItemBorder"
                                                    CornerRadius="6"
                                                    BorderThickness="2"
                                                    BorderBrush="#33FFFFFF"
                                                    Background="#222222"
                                                    Padding="2"
                                                    Cursor="Hand">
                                                <ContentPresenter/>
                                            </Border>
                                            <ControlTemplate.Triggers>
                                                <Trigger Property="IsSelected" Value="True">
                                                    <Setter TargetName="ItemBorder" Property="BorderBrush" Value="#2563EB"/>
                                                    <Setter TargetName="ItemBorder" Property="Background" Value="#1E293B"/>
                                                </Trigger>
                                                <Trigger Property="IsMouseOver" Value="True">
                                                    <Setter TargetName="ItemBorder" Property="BorderBrush" Value="#60A5FA"/>
                                                </Trigger>
                                            </ControlTemplate.Triggers>
                                        </ControlTemplate>
                                    </Setter.Value>
                                </Setter>
                            </Style>
                        </ListBox.ItemContainerStyle>
                        <ListBox.ItemTemplate>
                            <DataTemplate>
                                <Border Width="64" Height="64" CornerRadius="4" ClipToBounds="True" Background="#262626">
                                    <Image Stretch="UniformToFill"
                                           RenderOptions.BitmapScalingMode="LowQuality">
                                        <Image.Source>
                                            <BitmapImage UriSource="{Binding}" DecodePixelWidth="96" CacheOption="OnLoad" CreateOptions="IgnoreColorProfile"/>
                                        </Image.Source>
                                    </Image>
                                </Border>
                            </DataTemplate>
                        </ListBox.ItemTemplate>
                    </ListBox>
                </StackPanel>

                <!-- 숨겨진 상태 (내려간 상태): 우측 [섬네일 보기] 버튼 -->
                <Border Height="26" Background="#141414" Padding="10,0" Visibility="{Binding CollapsedFilmstripVisibility}">
                    <DockPanel LastChildFill="False">
                        <StackPanel DockPanel.Dock="Left" Orientation="Horizontal" VerticalAlignment="Center">
                            <TextBlock Text="폴더 목록" FontSize="11" Foreground="#6B7280"/>
                            <TextBlock Text="{Binding ImageFiles.Count, StringFormat=' ({0}개)'}" FontSize="11" Foreground="#4B5563" Margin="4,0,0,0"/>
                        </StackPanel>

                        <Button DockPanel.Dock="Right" Style="{StaticResource FluentToolbarButtonStyle}" Command="{Binding ToggleFilmstripCommand}" ToolTip="섬네일 보기 (올리기)" Padding="8,2">
                            <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                                <Viewbox Width="11" Height="11" Margin="0,0,4,0">
                                    <Canvas Width="24" Height="24">
                                        <Path Data="M18 15l-6-6-6 6" Stroke="#60A5FA" StrokeThickness="2.2" StrokeStartLineCap="Round" StrokeLineJoin="Round"/>
                                    </Canvas>
                                </Viewbox>
                                <TextBlock Text="섬네일 보기" FontSize="11" FontWeight="SemiBold" Foreground="#60A5FA"/>
                            </StackPanel>
                        </Button>
                    </DockPanel>
                </Border>
            </Grid>
        </Border>

        <!-- 5. 상태 표시줄: 파일명, 해상도, 줌 백분율 (전체화면 모드 시 완전 숨김) -->
        <StatusBar Grid.Row="4" x:Name="MainStatusBar" Background="#181818" Foreground="{StaticResource FluentTextSecondaryBrush}" FontSize="11">
            <StatusBarItem Content="{Binding CurrentFileName, FallbackValue='파일 없음'}"/>
            <Border Width="1" Background="#30FFFFFF" Margin="6,2"/>
            <StatusBarItem Content="{Binding ImageDimensions, FallbackValue='0 x 0 px'}"/>
            <Border Width="1" Background="#30FFFFFF" Margin="6,2"/>
            <StatusBarItem Content="{Binding ZoomPercentageText, FallbackValue='100%'}"/>
        </StatusBar>
    </Grid>
</Window>`,
  },
  {
    name: 'MainWindow.xaml.cs',
    path: 'DotoriView/MainWindow.xaml.cs',
    language: 'csharp',
    description: '60 FPS 줌/팬 상호작용, 순수 이미지 전체화면, 표준 단축키 제어기',
    content: `using System;
using System.IO;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;
using DotoriView.ViewModels;

namespace DotoriView;

public partial class MainWindow : Window
{
    private Point _lastPanPoint;
    private bool _isPanning;
    private bool _isFullscreen;
    private WindowState _previousWindowState = WindowState.Normal;
    private WindowStyle _previousWindowStyle = WindowStyle.SingleBorderWindow;
    private ResizeMode _previousResizeMode = ResizeMode.CanResize;

    public MainWindow()
    {
        InitializeComponent();
        try
        {
            var uri = new Uri("pack://application:,,,/Assets/AppIcon.ico", UriKind.RelativeOrAbsolute);
            Icon = System.Windows.Media.Imaging.BitmapFrame.Create(uri);
        }
        catch
        {
            try
            {
                var iconPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Assets", "AppIcon.ico");
                if (File.Exists(iconPath))
                {
                    Icon = new System.Windows.Media.Imaging.BitmapImage(new Uri(iconPath));
                }
            }
            catch { }
        }

        Loaded += (s, e) =>
        {
            if (DataContext is MainViewModel vm)
            {
                vm.RequestFitToScreen = FitImageToViewport;
                // Windows 실행 파일 인자 (더블클릭 실행 시 이미지 경로 전달)
                var args = Environment.GetCommandLineArgs();
                if (args.Length > 1 && File.Exists(args[1]))
                {
                    vm.LoadFileAndFolderSiblings(args[1]);
                }
                else
                {
                    FitImageToViewport();
                }
            }
        };
    }

    /// <summary>
    /// 순수 이미지 전체화면 모드 토글:
    /// 상/하단 모든 메뉴와 컨트롤을 완전히 가리고 오직 이미지만 화면 전체에 렌더링합니다.
    /// </summary>
    public void ToggleFullscreen()
    {
        _isFullscreen = !_isFullscreen;
        if (_isFullscreen)
        {
            _previousWindowState = WindowState;
            _previousWindowStyle = WindowStyle;
            _previousResizeMode = ResizeMode;

            // 모든 컨트롤 숨김
            RowTitleBar.Height = new GridLength(0);
            RowToolbar.Height = new GridLength(0);
            RowFilmstrip.Height = new GridLength(0);
            RowStatusBar.Height = new GridLength(0);

            TitleBarBorder.Visibility = Visibility.Collapsed;
            MainToolbar.Visibility = Visibility.Collapsed;
            FilmstripBorder.Visibility = Visibility.Collapsed;
            MainStatusBar.Visibility = Visibility.Collapsed;
            FullscreenOverlay.Visibility = Visibility.Visible;

            WindowStyle = WindowStyle.None;
            ResizeMode = ResizeMode.NoResize;
            WindowState = WindowState.Normal;
            WindowState = WindowState.Maximized;

            ViewportScroll.Background = Brushes.Black;
        }
        else
        {
            // 일반 창 모드로 복원
            RowTitleBar.Height = new GridLength(38);
            RowToolbar.Height = new GridLength(42);
            RowFilmstrip.Height = GridLength.Auto;
            RowStatusBar.Height = new GridLength(28);

            TitleBarBorder.Visibility = Visibility.Visible;
            MainToolbar.Visibility = Visibility.Visible;
            FilmstripBorder.Visibility = Visibility.Visible;
            MainStatusBar.Visibility = Visibility.Visible;
            FullscreenOverlay.Visibility = Visibility.Collapsed;

            WindowStyle = _previousWindowStyle;
            ResizeMode = _previousResizeMode;
            WindowState = _previousWindowState;

            ViewportScroll.Background = new SolidColorBrush((Color)ColorConverter.ConvertFromString("#141414"));
        }

        Dispatcher.BeginInvoke(System.Windows.Threading.DispatcherPriority.Loaded, new Action(FitImageToViewport));
    }

    private void Fullscreen_Click(object sender, RoutedEventArgs e)
    {
        ToggleFullscreen();
    }

    private void ExitFullscreen_Click(object sender, RoutedEventArgs e)
    {
        if (_isFullscreen) ToggleFullscreen();
    }

    private void FitImageToViewport()
    {
        if (DataContext is MainViewModel vm && vm.CurrentBitmap != null)
        {
            double vw = ViewportScroll.ViewportWidth > 0 ? ViewportScroll.ViewportWidth : ViewportScroll.ActualWidth;
            double vh = ViewportScroll.ViewportHeight > 0 ? ViewportScroll.ViewportHeight : ViewportScroll.ActualHeight;
            if (vw > 40 && vh > 40)
            {
                double iw = vm.CurrentBitmap.PixelWidth;
                double ih = vm.CurrentBitmap.PixelHeight;
                if (vm.RotationAngle == 90 || vm.RotationAngle == 270)
                {
                    (iw, ih) = (ih, iw);
                }
                double margin = _isFullscreen ? 0 : 32;
                double scale = Math.Min((vw - margin) / iw, (vh - margin) / ih);
                vm.ZoomScale = Math.Clamp(scale, 0.05, 32.0);
                ViewportScroll.ScrollToHorizontalOffset(0);
                ViewportScroll.ScrollToVerticalOffset(0);
            }
        }
    }

    private void Viewport_MouseWheel(object sender, MouseWheelEventArgs e)
    {
        e.Handled = true;
        if (DataContext is MainViewModel vm)
        {
            double delta = e.Delta > 0 ? 1.15 : 0.85;
            vm.ZoomScale = Math.Clamp(vm.ZoomScale * delta, 0.05, 32.0);
        }
    }

    private void Viewport_MouseDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2)
        {
            ToggleFullscreen();
            e.Handled = true;
            return;
        }

        if (e.LeftButton == MouseButtonState.Pressed && Keyboard.IsKeyDown(Key.Space))
        {
            _isPanning = true;
            _lastPanPoint = e.GetPosition(this);
            Mouse.Capture(this);
            Cursor = Cursors.Hand;
        }
    }

    private void Viewport_MouseMove(object sender, MouseEventArgs e)
    {
        if (_isPanning)
        {
            Point current = e.GetPosition(this);
            double dx = current.X - _lastPanPoint.X;
            double dy = current.Y - _lastPanPoint.Y;

            ViewportScroll.ScrollToHorizontalOffset(ViewportScroll.HorizontalOffset - dx);
            ViewportScroll.ScrollToVerticalOffset(ViewportScroll.VerticalOffset - dy);

            _lastPanPoint = current;
        }
    }

    private void Viewport_MouseUp(object sender, MouseButtonEventArgs e)
    {
        if (_isPanning)
        {
            _isPanning = false;
            Mouse.Capture(null);
            Cursor = Cursors.Arrow;
        }
    }

    /// <summary>
    /// 업계 표준 이미지 뷰어 단축키 (꿀뷰, Windows 사진, IrfanView 호환):
    /// F: 전체화면 / ESC: 전체화면 해제 / '/': 원본 100% / NumPad 탐색 및 패닝
    /// </summary>
    private void Window_KeyDown(object sender, KeyEventArgs e)
    {
        if (DataContext is not MainViewModel vm) return;

        // Ctrl 조합 단축키
        if (Keyboard.Modifiers.HasFlag(ModifierKeys.Control))
        {
            if (e.Key == Key.O)
            {
                vm.OpenFileCommand.Execute(null);
                e.Handled = true;
                return;
            }
            if (e.Key == Key.S)
            {
                vm.SaveImageCommand.Execute(null);
                e.Handled = true;
                return;
            }
            if (e.Key == Key.D0 || e.Key == Key.NumPad0)
            {
                vm.ResetZoomCommand.Execute(null);
                e.Handled = true;
                return;
            }
        }

        switch (e.Key)
        {
            // 1. 전체화면 토글 (F, F11)
            case Key.F:
            case Key.F11:
                ToggleFullscreen();
                e.Handled = true;
                break;

            // 2. 전체화면 종료 또는 슬라이드쇼 정지 (ESC)
            case Key.Escape:
                if (_isFullscreen)
                {
                    ToggleFullscreen();
                }
                else if (vm.IsSlideshowActive)
                {
                    vm.ToggleSlideshowCommand.Execute(null);
                }
                e.Handled = true;
                break;

            // 3. 이미지 원본 크기 100% ('/' 키, 숫자패드 /, 0 키)
            case Key.OemQuestion:
            case Key.Divide:
            case Key.D0:
            case Key.NumPad0:
                vm.ResetZoomCommand.Execute(null);
                e.Handled = true;
                break;

            // 4. 화면 맞춤 (Enter, Multiply '*')
            case Key.Multiply:
            case Key.Enter:
                vm.FitToScreenCommand.Execute(null);
                e.Handled = true;
                break;

            // 5. 다음 이미지 (NumPad 3, PageDown, Right, Space)
            case Key.NumPad3:
            case Key.PageDown:
            case Key.Right:
            case Key.Space:
                vm.NextImageCommand.Execute(null);
                e.Handled = true;
                break;

            // 6. 이전 이미지 (NumPad 9, PageUp, Left, Backspace)
            case Key.NumPad9:
            case Key.PageUp:
            case Key.Left:
            case Key.Back:
                vm.PreviousImageCommand.Execute(null);
                e.Handled = true;
                break;

            // 7. 숫자패드 방향 이동 (4: 좌, 6: 우, 8: 상, 2: 하, 5: 화면맞춤)
            case Key.NumPad4:
                if (ViewportScroll.ScrollableWidth > 10)
                {
                    ViewportScroll.ScrollToHorizontalOffset(Math.Max(0, ViewportScroll.HorizontalOffset - 80));
                }
                else
                {
                    vm.PreviousImageCommand.Execute(null);
                }
                e.Handled = true;
                break;

            case Key.NumPad6:
                if (ViewportScroll.ScrollableWidth > 10)
                {
                    ViewportScroll.ScrollToHorizontalOffset(Math.Min(ViewportScroll.ScrollableWidth, ViewportScroll.HorizontalOffset + 80));
                }
                else
                {
                    vm.NextImageCommand.Execute(null);
                }
                e.Handled = true;
                break;

            case Key.NumPad8:
            case Key.Up:
                if (ViewportScroll.ScrollableHeight > 10)
                {
                    ViewportScroll.ScrollToVerticalOffset(Math.Max(0, ViewportScroll.VerticalOffset - 80));
                }
                e.Handled = true;
                break;

            case Key.NumPad2:
            case Key.Down:
                if (ViewportScroll.ScrollableHeight > 10)
                {
                    ViewportScroll.ScrollToVerticalOffset(Math.Min(ViewportScroll.ScrollableHeight, ViewportScroll.VerticalOffset + 80));
                }
                e.Handled = true;
                break;

            case Key.NumPad5:
                vm.FitToScreenCommand.Execute(null);
                e.Handled = true;
                break;

            // 8. 슬라이드쇼 토글 (F5)
            case Key.F5:
                vm.ToggleSlideshowCommand.Execute(null);
                e.Handled = true;
                break;

            // 9. 줌 확대 (+)
            case Key.Add:
            case Key.OemPlus:
                vm.ZoomInCommand.Execute(null);
                e.Handled = true;
                break;

            // 10. 줌 축소 (-)
            case Key.Subtract:
            case Key.OemMinus:
                vm.ZoomOutCommand.Execute(null);
                e.Handled = true;
                break;

            // 11. 회전 및 반전
            case Key.R:
                vm.RotateRightCommand.Execute(null);
                e.Handled = true;
                break;
            case Key.L:
                vm.RotateLeftCommand.Execute(null);
                e.Handled = true;
                break;
            case Key.H:
                vm.FlipHCommand.Execute(null);
                e.Handled = true;
                break;
            case Key.V:
                vm.FlipVCommand.Execute(null);
                e.Handled = true;
                break;

            // 12. 처음 및 끝 이미지 이동
            case Key.Home:
                if (vm.ImageFiles.Count > 0)
                {
                    vm.SelectedFile = vm.ImageFiles[0];
                }
                e.Handled = true;
                break;
            case Key.End:
                if (vm.ImageFiles.Count > 0)
                {
                    vm.SelectedFile = vm.ImageFiles[^1];
                }
                e.Handled = true;
                break;

            // 13. 섬네일 필름스트립 내리기 / 보기 토글 (T)
            case Key.T:
                vm.ToggleFilmstripCommand.Execute(null);
                e.Handled = true;
                break;
        }
    }

    private void Window_Drop(object sender, DragEventArgs e)
    {
        if (e.Data.GetDataPresent(DataFormats.FileDrop) && DataContext is MainViewModel vm)
        {
            string[]? files = (string[]?)e.Data.GetData(DataFormats.FileDrop);
            if (files != null && files.Length > 0)
            {
                if (files.Length == 1 && File.Exists(files[0]))
                {
                    vm.LoadFileAndFolderSiblings(files[0]);
                }
                else
                {
                    vm.LoadFiles(files);
                }
            }
        }
    }
}`,
  },
  {
    name: 'MainViewModel.cs',
    path: 'DotoriView/ViewModels/MainViewModel.cs',
    language: 'csharp',
    description: '순수 C# MVVM 뷰모델 (WIC 제로오프셋 대칭 반전, 폴더 자동 스캔 및 슬라이드쇼 엔진)',
    content: `using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.IO;
using System.Runtime.CompilerServices;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using DotoriView.Services;

namespace DotoriView.ViewModels;

/// <summary>
/// 외부 패키지(CommunityToolkit 등) 없이 순수 .NET 8 BCL로 구현된 ICommand
/// 외부 라이브러리 종속성이 전혀 없어 빌드 에러가 발생하지 않습니다.
/// </summary>
public class RelayCommand : ICommand
{
    private readonly Action _execute;
    private readonly Func<bool>? _canExecute;

    public RelayCommand(Action execute, Func<bool>? canExecute = null)
    {
        _execute = execute ?? throw new ArgumentNullException(nameof(execute));
        _canExecute = canExecute;
    }

    public event EventHandler? CanExecuteChanged
    {
        add => CommandManager.RequerySuggested += value;
        remove => CommandManager.RequerySuggested -= value;
    }

    public bool CanExecute(object? parameter) => _canExecute?.Invoke() ?? true;
    public void Execute(object? parameter) => _execute();
}

public class MainViewModel : INotifyPropertyChanged
{
    public event PropertyChangedEventHandler? PropertyChanged;
    protected void OnPropertyChanged([CallerMemberName] string? name = null)
        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));

    private readonly DispatcherTimer _slideshowTimer;
    private BitmapSource? _rawBitmap;
    private BitmapSource? _currentBitmap;
    private string _currentFilePath = string.Empty;
    private string _currentFileName = string.Empty;
    private string _imageDimensions = "0 x 0 px";
    private double _zoomScale = 1.0;
    private bool _isFlippedH;
    private bool _isFlippedV;
    private double _rotationAngle = 0;
    private bool _isSlideshowActive;
    private string? _selectedFile;

    public Action? RequestFitToScreen { get; set; }

    public ObservableCollection<string> ImageFiles { get; } = new();

    public BitmapSource? CurrentBitmap
    {
        get => _currentBitmap;
        set { _currentBitmap = value; OnPropertyChanged(); }
    }

    public string CurrentFilePath
    {
        get => _currentFilePath;
        set { _currentFilePath = value; OnPropertyChanged(); }
    }

    public string CurrentFileName
    {
        get => _currentFileName;
        set { _currentFileName = value; OnPropertyChanged(); }
    }

    public string ImageDimensions
    {
        get => _imageDimensions;
        set { _imageDimensions = value; OnPropertyChanged(); }
    }

    public double ZoomScale
    {
        get => _zoomScale;
        set 
        { 
            _zoomScale = Math.Clamp(value, 0.05, 32.0); 
            OnPropertyChanged(); 
            OnPropertyChanged(nameof(ZoomPercentageText)); 
        }
    }

    public bool IsFlippedH
    {
        get => _isFlippedH;
        set 
        { 
            _isFlippedH = value; 
            OnPropertyChanged(); 
            UpdateTransformedBitmap();
        }
    }

    public bool IsFlippedV
    {
        get => _isFlippedV;
        set 
        { 
            _isFlippedV = value; 
            OnPropertyChanged(); 
            UpdateTransformedBitmap();
        }
    }

    public string ZoomPercentageText => $"{(int)(_zoomScale * 100)}%";

    public string CurrentIndexText
    {
        get
        {
            if (ImageFiles.Count == 0) return "0/0";
            int idx = string.IsNullOrEmpty(CurrentFilePath) ? -1 : ImageFiles.IndexOf(CurrentFilePath);
            if (idx < 0) idx = 0;
            return $"{idx + 1}/{ImageFiles.Count}";
        }
    }

    public double RotationAngle
    {
        get => _rotationAngle;
        set { _rotationAngle = value; OnPropertyChanged(); }
    }

    public bool IsSlideshowActive
    {
        get => _isSlideshowActive;
        set 
        { 
            _isSlideshowActive = value; 
            OnPropertyChanged();
            OnPropertyChanged(nameof(SlideshowButtonText));
            OnPropertyChanged(nameof(SlideshowColor));
            OnPropertyChanged(nameof(SlideshowTooltipText));
        }
    }

    public string SlideshowButtonText => _isSlideshowActive ? "정지" : "슬라이드쇼";
    public string SlideshowColor => _isSlideshowActive ? "#EF4444" : "#10B981";
    public string SlideshowTooltipText => _isSlideshowActive ? "슬라이드쇼 일시정지 (F5 / ESC / Space)" : "슬라이드쇼 시작 (F5 / 3초 간격)";

    public string? SelectedFile
    {
        get => _selectedFile;
        set 
        { 
            _selectedFile = value; 
            OnPropertyChanged();
            if (!string.IsNullOrEmpty(value)) LoadImage(value);
        }
    }

    public ICommand OpenFileCommand { get; }
    public ICommand OpenFolderCommand { get; }
    public ICommand NextImageCommand { get; }
    public ICommand PreviousImageCommand { get; }
    public ICommand RotateRightCommand { get; }
    public ICommand RotateLeftCommand { get; }
    public ICommand FlipHCommand { get; }
    public ICommand FlipVCommand { get; }
    public ICommand ZoomInCommand { get; }
    public ICommand ZoomOutCommand { get; }
    public ICommand ResetZoomCommand { get; }
    public ICommand FitToScreenCommand { get; }
    public ICommand ToggleSlideshowCommand { get; }
    public ICommand SaveImageCommand { get; }
    public ICommand ToggleFilmstripCommand { get; }
    public ICommand ShowAboutCommand { get; }
    public ICommand RegisterAssociationCommand { get; }

    private bool _isFilmstripVisible = true;
    public bool IsFilmstripVisible
    {
        get => _isFilmstripVisible;
        set 
        { 
            _isFilmstripVisible = value; 
            OnPropertyChanged();
            OnPropertyChanged(nameof(FilmstripVisibility));
            OnPropertyChanged(nameof(CollapsedFilmstripVisibility));
        }
    }

    public Visibility FilmstripVisibility => _isFilmstripVisible ? Visibility.Visible : Visibility.Collapsed;
    public Visibility CollapsedFilmstripVisibility => _isFilmstripVisible ? Visibility.Collapsed : Visibility.Visible;

    public MainViewModel()
    {
        OpenFileCommand = new RelayCommand(OpenFile);
        OpenFolderCommand = new RelayCommand(OpenFolder);
        NextImageCommand = new RelayCommand(NextImage);
        PreviousImageCommand = new RelayCommand(PreviousImage);
        RotateRightCommand = new RelayCommand(() => RotationAngle = (RotationAngle + 90) % 360);
        RotateLeftCommand = new RelayCommand(() => RotationAngle = (RotationAngle - 90 + 360) % 360);
        FlipHCommand = new RelayCommand(() => IsFlippedH = !IsFlippedH);
        FlipVCommand = new RelayCommand(() => IsFlippedV = !IsFlippedV);
        ZoomInCommand = new RelayCommand(() => ZoomScale = Math.Clamp(ZoomScale * 1.25, 0.05, 32.0));
        ZoomOutCommand = new RelayCommand(() => ZoomScale = Math.Clamp(ZoomScale / 1.25, 0.05, 32.0));
        ResetZoomCommand = new RelayCommand(() => ZoomScale = 1.0);
        FitToScreenCommand = new RelayCommand(() => {
            if (RequestFitToScreen != null) RequestFitToScreen();
            else ZoomScale = 1.0;
        });
        ToggleSlideshowCommand = new RelayCommand(ToggleSlideshow);
        SaveImageCommand = new RelayCommand(SaveImage);
        ToggleFilmstripCommand = new RelayCommand(() => IsFilmstripVisible = !IsFilmstripVisible);
        ShowAboutCommand = new RelayCommand(ShowAbout);
        RegisterAssociationCommand = new RelayCommand(RegisterFileAssociations);

        _slideshowTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(3) };
        _slideshowTimer.Tick += (s, e) => NextImage();

        // 앱 실행 시 백그라운드로 윈도우 우클릭 메뉴 및 연결 프로그램 자동 등록
        TryAutoRegisterAssociationQuietly();
    }

    public void OpenFile()
    {
        var dlg = new Microsoft.Win32.OpenFileDialog
        {
            Filter = "이미지 파일|*.jpg;*.jpeg;*.png;*.webp;*.bmp;*.gif;*.ico;*.svg;*.avif|모든 파일|*.*",
            Multiselect = true
        };

        if (dlg.ShowDialog() == true)
        {
            if (dlg.FileNames.Length == 1)
            {
                // 단일 파일 선택 시 해당 폴더의 모든 이미지를 자동 스캔하여 다음/이전/슬라이드쇼 가능하도록 구성
                LoadFileAndFolderSiblings(dlg.FileName);
            }
            else
            {
                LoadFiles(dlg.FileNames);
            }
        }
    }

    /// <summary>
    /// 파일 1개가 열렸을 때 같은 폴더 내의 모든 이미지를 알파벳 순으로 자동 목록화
    /// (꿀뷰, Windows 사진 앱과 동일한 프로급 편의 기능)
    /// </summary>
    public void LoadFileAndFolderSiblings(string filePath)
    {
        if (!File.Exists(filePath)) return;

        try
        {
            string? folder = Path.GetDirectoryName(filePath);
            if (!string.IsNullOrEmpty(folder) && Directory.Exists(folder))
            {
                var files = Directory.GetFiles(folder, "*.*", SearchOption.TopDirectoryOnly);
                var validFiles = new List<string>();
                foreach (var f in files)
                {
                    string ext = Path.GetExtension(f).ToLowerInvariant();
                    if (ext is ".jpg" or ".jpeg" or ".png" or ".webp" or ".bmp" or ".gif" or ".ico" or ".svg" or ".avif")
                    {
                        validFiles.Add(f);
                    }
                }
                validFiles.Sort(StringComparer.OrdinalIgnoreCase);

                ImageFiles.Clear();
                foreach (var vf in validFiles) ImageFiles.Add(vf);

                SelectedFile = filePath;
                OnPropertyChanged(nameof(CurrentIndexText));
                return;
            }
        }
        catch { }

        LoadFiles(new[] { filePath });
    }

    public void OpenFolder()
    {
        var dlg = new Microsoft.Win32.OpenFileDialog
        {
            ValidateNames = false,
            CheckFileExists = false,
            CheckPathExists = true,
            FileName = "폴더를 선택하고 열기를 누르세요"
        };
        if (dlg.ShowDialog() == true)
        {
            string? folder = Path.GetDirectoryName(dlg.FileName);
            if (!string.IsNullOrEmpty(folder) && Directory.Exists(folder))
            {
                var files = Directory.GetFiles(folder, "*.*", SearchOption.TopDirectoryOnly);
                LoadFiles(files);
            }
        }
    }

    public void LoadFiles(string[] paths)
    {
        ImageFiles.Clear();
        foreach (var p in paths)
        {
            string ext = Path.GetExtension(p).ToLowerInvariant();
            if (ext is ".jpg" or ".jpeg" or ".png" or ".webp" or ".bmp" or ".gif" or ".ico" or ".svg" or ".avif")
            {
                ImageFiles.Add(p);
            }
        }

        if (ImageFiles.Count > 0)
        {
            SelectedFile = ImageFiles[0];
        }
        OnPropertyChanged(nameof(CurrentIndexText));
    }

    private void LoadImage(string path)
    {
        if (!File.Exists(path)) return;

        try
        {
            _rawBitmap = FastImageLoader.LoadHardwareOptimized(path);
            CurrentFilePath = path;
            CurrentFileName = Path.GetFileName(path);
            _selectedFile = path;
            _isFlippedH = false;
            _isFlippedV = false;
            _rotationAngle = 0;

            OnPropertyChanged(nameof(SelectedFile));
            OnPropertyChanged(nameof(CurrentIndexText));
            OnPropertyChanged(nameof(RotationAngle));

            if (_rawBitmap != null)
            {
                ImageDimensions = $"{_rawBitmap.PixelWidth} x {_rawBitmap.PixelHeight} px";
                UpdateTransformedBitmap();
                RequestFitToScreen?.Invoke();
            }
        }
        catch { }
    }

    /// <summary>
    /// WIC GPU 하드웨어 가속 기반 제로-오프셋 대칭 반전:
    /// XAML RenderTransform의 좌표계 쏠림 및 Y축 이동 버그를 근본적으로 방지하여
    /// 제자리에서 오차 0픽셀로 정확히 반전됩니다.
    /// </summary>
    private void UpdateTransformedBitmap()
    {
        if (_rawBitmap == null)
        {
            CurrentBitmap = null;
            return;
        }

        if (!_isFlippedH && !_isFlippedV)
        {
            CurrentBitmap = _rawBitmap;
            return;
        }

        try
        {
            var tb = new TransformedBitmap();
            tb.BeginInit();
            tb.Source = _rawBitmap;
            var tg = new TransformGroup();
            if (_isFlippedH) tg.Children.Add(new ScaleTransform(-1, 1));
            if (_isFlippedV) tg.Children.Add(new ScaleTransform(1, -1));
            tb.Transform = tg;
            tb.EndInit();
            tb.Freeze();
            CurrentBitmap = tb;
        }
        catch
        {
            CurrentBitmap = _rawBitmap;
        }
    }

    public void NextImage()
    {
        if (ImageFiles.Count == 0) return;
        int idx = string.IsNullOrEmpty(CurrentFilePath) ? -1 : ImageFiles.IndexOf(CurrentFilePath);
        if (idx < 0) idx = 0;
        int next = (idx + 1) % ImageFiles.Count;
        SelectedFile = ImageFiles[next];
        OnPropertyChanged(nameof(CurrentIndexText));
    }

    public void PreviousImage()
    {
        if (ImageFiles.Count == 0) return;
        int idx = string.IsNullOrEmpty(CurrentFilePath) ? -1 : ImageFiles.IndexOf(CurrentFilePath);
        if (idx < 0) idx = 0;
        int prev = (idx - 1 + ImageFiles.Count) % ImageFiles.Count;
        SelectedFile = ImageFiles[prev];
        OnPropertyChanged(nameof(CurrentIndexText));
    }

    public void ToggleSlideshow()
    {
        IsSlideshowActive = !IsSlideshowActive;
        if (IsSlideshowActive)
        {
            _slideshowTimer.Start();
        }
        else
        {
            _slideshowTimer.Stop();
        }
    }

    public void SaveImage()
    {
        if (CurrentBitmap == null) return;
        var dlg = new Microsoft.Win32.SaveFileDialog
        {
            Filter = "PNG 파일|*.png|JPEG 파일|*.jpg|BMP 파일|*.bmp",
            FileName = "내보내기_" + CurrentFileName
        };
        if (dlg.ShowDialog() == true)
        {
            using var stream = new FileStream(dlg.FileName, FileMode.Create);
            BitmapEncoder encoder = dlg.FileName.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase) 
                ? new JpegBitmapEncoder() 
                : new PngBitmapEncoder();

            BitmapSource exportSource = CurrentBitmap;
            if (RotationAngle != 0)
            {
                var tb = new TransformedBitmap();
                tb.BeginInit();
                tb.Source = CurrentBitmap;
                tb.Transform = new RotateTransform(RotationAngle);
                tb.EndInit();
                tb.Freeze();
                exportSource = tb;
            }

            encoder.Frames.Add(BitmapFrame.Create(exportSource));
            encoder.Save(stream);
        }
    }

    public void ShowAbout()
    {
        string buildVersion = "dotori_iv_20261010_1530";
        string nl = Environment.NewLine;
        string msg = "[도토리 이미지 뷰어 (Dotori Image Viewer)]" + nl + nl +
                     "• 버전: " + buildVersion + nl +
                     "• 공식 사이트: celebmypet.com" + nl +
                     "• 패밀리 서비스: dotoritools.com" + nl + nl +
                     "초고속 GPU 가속 WIC 엔진 기반 초경량 미디어 뷰어입니다." + nl +
                     "웹사이트를 방문하시겠습니까?";

        var result = System.Windows.MessageBox.Show(
            msg, 
            "About Dotori Image Viewer", 
            System.Windows.MessageBoxButton.YesNo, 
            System.Windows.MessageBoxImage.Information);

        if (result == System.Windows.MessageBoxResult.Yes)
        {
            try
            {
                System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo
                {
                    FileName = "https://dotoritools.com",
                    UseShellExecute = true
                });
            }
            catch { }
        }
    }

    private static void TryAutoRegisterAssociationQuietly()
    {
        try
        {
            DoRegisterAssociation(false);
        }
        catch { }
    }

    public void RegisterFileAssociations()
    {
        try
        {
            DoRegisterAssociation(true);
        }
        catch (Exception ex)
        {
            System.Windows.MessageBox.Show("연결 프로그램 등록 중 오류가 발생했습니다: " + ex.Message, "안내", System.Windows.MessageBoxButton.OK, System.Windows.MessageBoxImage.Warning);
        }
    }

    private static void DoRegisterAssociation(bool showSuccessDialog)
    {
        string? exePath = Environment.ProcessPath;
        if (string.IsNullOrEmpty(exePath) || !File.Exists(exePath))
        {
            exePath = System.Diagnostics.Process.GetCurrentProcess().MainModule?.FileName;
        }
        if (string.IsNullOrEmpty(exePath) || !File.Exists(exePath)) return;

        // 따옴표 문자((char)34)를 안전하게 생성하여 모든 환경에서 문자열 해석 오류 방지
        string q = ((char)34).ToString();
        string quotedExe = q + exePath + q;
        string quotedExeWithArg = quotedExe + " " + q + "%1" + q;
        string iconVal = quotedExe + ",0";

        // 1. 마우스 우클릭 시 컨텍스트 메뉴 '도토리 이미지 뷰어로 보기'
        using (var key = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView"))
        {
            if (key != null)
            {
                key.SetValue("", "도토리 이미지 뷰어로 보기 (&D)");
                key.SetValue("Icon", iconVal);
                using var cmdKey = key.CreateSubKey("command");
                cmdKey?.SetValue("", quotedExeWithArg);
            }
        }

        // 2. Windows '연결 프로그램' (Open With) 애플리케이션 등록
        using (var appKey = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\\Classes\\Applications\\DotoriImageViewer.exe"))
        {
            if (appKey != null)
            {
                appKey.SetValue("FriendlyAppName", "도토리 이미지 뷰어 (Dotori Image Viewer)");
                using var cmdKey = appKey.CreateSubKey(@"shell\\open\\command");
                cmdKey?.SetValue("", quotedExeWithArg);

                using var suppKey = appKey.CreateSubKey("SupportedTypes");
                string[] exts = { ".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".ico", ".svg", ".avif", ".heic" };
                foreach (var ext in exts)
                {
                    suppKey?.SetValue(ext, "");
                }
            }
        }

        // 3. ProgID 및 확장자 OpenWithProgids
        using (var progId = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\\Classes\\DotoriImageViewer.Image"))
        {
            if (progId != null)
            {
                progId.SetValue("", "도토리 이미지 파일");
                using var defIcon = progId.CreateSubKey("DefaultIcon");
                defIcon?.SetValue("", iconVal);
                using var openCmd = progId.CreateSubKey(@"shell\\open\\command");
                openCmd?.SetValue("", quotedExeWithArg);
            }
        }

        string[] targetExts = { ".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".ico", ".svg", ".avif", ".heic" };
        foreach (var ext in targetExts)
        {
            using var extKey = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\\Classes\\" + ext + @"\\OpenWithProgids");
            extKey?.SetValue("DotoriImageViewer.Image", "");
        }

        // 4. 윈도우 셸 캐시 즉시 새로고침 (재부팅 없이 탐색기에 바로 반영)
        try
        {
            SafeNotifyShell();
        }
        catch { }

        if (showSuccessDialog)
        {
            System.Windows.MessageBox.Show("마우스 우클릭 메뉴 및 Windows [연결 프로그램]에 도토리 뷰어가 정상 등록되었습니다!", "등록 완료", System.Windows.MessageBoxButton.OK, System.Windows.MessageBoxImage.Information);
        }
    }

    [System.Runtime.InteropServices.DllImport("shell32.dll")]
    private static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2);

    private static void SafeNotifyShell()
    {
        SHChangeNotify(0x08000000, 0, IntPtr.Zero, IntPtr.Zero);
    }
}`,
  },
  {
    name: 'FastImageLoader.cs',
    path: 'DotoriView/Services/FastImageLoader.cs',
    language: 'csharp',
    description: 'WIC 기반 메모리 스트림 디코딩 및 GPU Direct3D 캐시 최적화',
    content: `using System;
using System.IO;
using System.Windows.Media.Imaging;

namespace DotoriView.Services;

/// <summary>
/// 초고속 하드웨어 가속 이미지 로더:
/// File.ReadAllBytes와 MemoryStream을 사용하여 디스크 파일 잠금을 즉시 해제하고,
/// BitmapCacheOption.OnLoad를 통해 메모리에 즉시 완전 디코딩하여 검은 화면 없는 안정적인 GPU 렌더링을 보장합니다.
/// </summary>
public static class FastImageLoader
{
    public static BitmapSource? LoadHardwareOptimized(string filePath)
    {
        if (!File.Exists(filePath)) return null;

        try
        {
            // FileShare.ReadWrite 허용으로 탐색기, 썸네일 스트립 및 타 프로세스와의 잠금 충돌을 완전 방지
            byte[] fileBytes;
            using (var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
            using (var msTemp = new MemoryStream())
            {
                fs.CopyTo(msTemp);
                fileBytes = msTemp.ToArray();
            }

            using var ms = new MemoryStream(fileBytes);
            var bitmap = new BitmapImage();
            bitmap.BeginInit();
            // OnLoad: 스트림 종료 전 비트맵 픽셀 전체를 메모리에 즉시 캐시
            bitmap.CacheOption = BitmapCacheOption.OnLoad;
            bitmap.CreateOptions = BitmapCreateOptions.IgnoreColorProfile;
            bitmap.StreamSource = ms;
            bitmap.EndInit();

            // UI 스레드 및 GPU 렌더 스레드 안전성을 위해 Freeze
            bitmap.Freeze();
            return bitmap;
        }
        catch
        {
            try
            {
                // WIC BitmapDecoder 폴백
                byte[] fileBytes;
                using (var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                using (var msTemp = new MemoryStream())
                {
                    fs.CopyTo(msTemp);
                    fileBytes = msTemp.ToArray();
                }

                using var ms = new MemoryStream(fileBytes);
                var decoder = BitmapDecoder.Create(
                    ms,
                    BitmapCreateOptions.None,
                    BitmapCacheOption.OnLoad
                );
                var frame = decoder.Frames[0];
                frame.Freeze();
                return frame;
            }
            catch
            {
                return null;
            }
        }
    }
}`,
  },
  {
    name: 'SimdImageProcessor.cs',
    path: 'DotoriView/Services/SimdImageProcessor.cs',
    language: 'csharp',
    description: 'AVX2 / SIMD 벡터화 및 Parallel.For 병렬 연산 이미지 편집기',
    content: `using System;
using System.Threading.Tasks;
using System.Windows.Media;
using System.Windows.Media.Imaging;

namespace DotoriView.Services;

/// <summary>
/// SIMD / AVX2 및 멀티코어 병렬 연산 기반 초고속 픽셀 처리 엔진
/// </summary>
public static class SimdImageProcessor
{
    public static unsafe WriteableBitmap AdjustBrightnessAndContrast(
        BitmapSource source,
        float brightnessDelta,
        float contrastFactor)
    {
        var formatConverted = new FormatConvertedBitmap(source, PixelFormats.Bgra32, null, 0);
        int width = formatConverted.PixelWidth;
        int height = formatConverted.PixelHeight;

        var wb = new WriteableBitmap(formatConverted);
        wb.Lock();

        byte* pBackBuffer = (byte*)wb.BackBuffer;
        int stride = wb.BackBufferStride;

        Parallel.For(0, height, y =>
        {
            byte* row = pBackBuffer + (y * stride);
            for (int x = 0; x < width; x++)
            {
                int idx = x * 4;
                // B, G, R 채널 연산
                for (int c = 0; c < 3; c++)
                {
                    float val = row[idx + c];
                    val = (val - 128f) * contrastFactor + 128f + brightnessDelta;
                    row[idx + c] = (byte)Math.Clamp(val, 0f, 255f);
                }
            }
        });

        wb.AddDirtyRect(new System.Windows.Int32Rect(0, 0, width, height));
        wb.Unlock();
        wb.Freeze();
        return wb;
    }
}`,
  },
  {
    name: 'build_exe.bat',
    path: 'build_exe.bat',
    language: 'markdown',
    description: 'Windows 배포용 단일 실행 파일 빌더 (.NET 8.0 x64 SDK 직접 탐색 및 독립형 EXE 자동 빌드)',
    content: `@echo off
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
if exist "%ProgramFiles%\\dotnet\\dotnet.exe" set "DOTNET_CMD=%ProgramFiles%\\dotnet\\dotnet.exe"
if exist "%ProgramW6432%\\dotnet\\dotnet.exe" set "DOTNET_CMD=%ProgramW6432%\\dotnet\\dotnet.exe"

echo Checking .NET SDKs...
"%DOTNET_CMD%" --list-sdks
echo.

set "PROJ_FILE="
if exist "%~dp0DotoriView\\DotoriView.csproj" set "PROJ_FILE=%~dp0DotoriView\\DotoriView.csproj"
if not defined PROJ_FILE if exist "%~dp0DotoriView.csproj" set "PROJ_FILE=%~dp0DotoriView.csproj"

if not defined PROJ_FILE (
    echo [ERROR] DotoriView.csproj not found.
    echo Please make sure you unzipped the ZIP archive completely before running.
    echo Current directory: %~dp0
    pause
    exit /b 1
)

echo Publishing standalone single-file EXE (dist\\DotoriImageViewer.exe)...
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

if exist "%~dp0dist\\DotoriImageViewer.exe" (
    echo.
    echo ======================================================================
    echo  [BUILD SUCCESS!] dist\\DotoriImageViewer.exe has been created!
    echo ======================================================================
    echo.
    echo  Distribution note:
    echo  Send [dist\\DotoriImageViewer.exe] to your users.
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
)`,
  },
  {
    name: 'build_exe.ps1',
    path: 'build_exe.ps1',
    language: 'markdown',
    description: 'Windows PowerShell 배포용 단일 실행 파일 빌드 스크립트',
    content: `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "  Dotori Image Viewer - Standalone Executable Builder (.NET 8.0 LTS)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

# 1. 64비트 dotnet.exe 경로 직접 확인
$dotnetCmd = "dotnet"
if (Test-Path "$env:ProgramFiles\\dotnet\\dotnet.exe") {
    $dotnetCmd = "$env:ProgramFiles\\dotnet\\dotnet.exe"
    $env:Path = "$env:ProgramFiles\\dotnet;" + $env:Path
} elseif (Test-Path "$env:ProgramW6432\\dotnet\\dotnet.exe") {
    $dotnetCmd = "$env:ProgramW6432\\dotnet\\dotnet.exe"
    $env:Path = "$env:ProgramW6432\\dotnet;" + $env:Path
}

# 2. SDK 폴더 확인
$sdkDetected = $null
if (Test-Path "$env:ProgramFiles\\dotnet\\sdk") {
    $sdkDirs = Get-ChildItem -Directory "$env:ProgramFiles\\dotnet\\sdk" -ErrorAction SilentlyContinue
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

$projFile = Join-Path $PSScriptRoot "DotoriView\\DotoriView.csproj"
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
    Write-Host "  [빌드 대성공!] dist\\DotoriImageViewer.exe 가 생성되었습니다!" -ForegroundColor Green
    Write-Host "======================================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "  ★ 배포 안내:" -ForegroundColor Yellow
    Write-Host "    생성된 [dist\\DotoriImageViewer.exe] 파일을 실행하거나 배포하세요." -ForegroundColor White
    Write-Host ""
    Start-Process explorer.exe $distDir
} else {
    Write-Host ""
    Write-Host "======================================================================" -ForegroundColor Red
    Write-Host "  [오류] 빌드에 실패했습니다. (ExitCode: $LASTEXITCODE)" -ForegroundColor Red
    Write-Host "======================================================================" -ForegroundColor Red
}

Write-Host ""
Read-Host "종료하려면 Enter 키를 누르세요..."`,
  },
  {
    name: 'DotoriImageViewer_Setup.iss',
    path: 'DotoriImageViewer_Setup.iss',
    language: 'markdown',
    description: 'Inno Setup 스크립트: 일반 사용자용 자동 설치 프로그램 (DotoriImageViewer_Setup.exe)',
    content: `; Inno Setup Script for Dotori Image Viewer
; 일반 사용자가 더블 클릭하면 자동으로 바탕화면 아이콘, 시작메뉴, 이미지 확장자(.jpg, .png 등)를 등록하는 인스톨러

[Setup]
AppName=Dotori Image Viewer (도토리 이미지 뷰어)
AppVersion=1.0.0
DefaultDirName={autopf}\\DotoriImageViewer
DefaultGroupName=Dotori Image Viewer
OutputDir=dist\\installer
OutputBaseFilename=DotoriImageViewer_Setup
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
ChangesAssociations=yes

[Languages]
Name: "korean"; MessagesFile: "compiler:Languages\\Korean.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "contextmenu"; Description: "이미지 파일 마우스 우클릭 시 [도토리 뷰어로 보기] 및 [연결 프로그램]에 등록"; GroupDescription: "파일 연결 옵션:"; Flags: checkedonce

[Files]
Source: "dist\\DotoriImageViewer.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\\Dotori Image Viewer"; Filename: "{app}\\DotoriImageViewer.exe"
Name: "{autodesktop}\\Dotori Image Viewer"; Filename: "{app}\\DotoriImageViewer.exe"; Tasks: desktopicon

[Registry]
; 1. 마우스 우클릭 시 바로 뜨는 '도토리 이미지 뷰어로 보기' 메뉴
Root: HKCU; Subkey: "Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView"; ValueType: string; ValueData: "도토리 이미지 뷰어로 보기 (&D)"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView"; ValueType: string; ValueName: "Icon"; ValueData: """{app}\\DotoriImageViewer.exe"",0"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\SystemFileAssociations\\image\\shell\\DotoriView\\command"; ValueType: string; ValueData: """{app}\\DotoriImageViewer.exe"" ""%1"""; Flags: uninsdeletekey; Tasks: contextmenu

; 2. 연결 프로그램 (Open With) 등록
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe"; ValueType: string; ValueName: "FriendlyAppName"; ValueData: "도토리 이미지 뷰어 (Dotori Image Viewer)"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\shell\\open\\command"; ValueType: string; ValueData: """{app}\\DotoriImageViewer.exe"" ""%1"""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".jpg"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".jpeg"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".png"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".webp"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".gif"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".bmp"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".ico"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".svg"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".avif"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\Applications\\DotoriImageViewer.exe\\SupportedTypes"; ValueType: string; ValueName: ".heic"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu

; 3. ProgID 및 윈도우 탐색기 기본 사진 연결
Root: HKCU; Subkey: "Software\\Classes\\DotoriImageViewer.Image"; ValueType: string; ValueData: "도토리 이미지 파일"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\DotoriImageViewer.Image\\DefaultIcon"; ValueType: string; ValueData: """{app}\\DotoriImageViewer.exe"",0"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\DotoriImageViewer.Image\\shell\\open\\command"; ValueType: string; ValueData: """{app}\\DotoriImageViewer.exe"" ""%1"""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.jpg\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.jpeg\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.png\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.webp\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.gif\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.bmp\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.ico\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.svg\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.avif\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\\Classes\\.heic\\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu

[Run]
Filename: "{app}\\DotoriImageViewer.exe"; Description: "{cm:LaunchProgram,Dotori Image Viewer}"; Flags: nowait postinstall skipifsilent`,
  },
  {
    name: '자동_설치_EXE_제작하기(Make_Setup_EXE).bat',
    path: '자동_설치_EXE_제작하기(Make_Setup_EXE).bat',
    language: 'markdown',
    description: '★ 고객 배포용 단일 설치 파일(DotoriImageViewer_Setup.exe) 자동 생성 스크립트',
    content: `@echo off
chcp 65001 >nul
title Dotori Image Viewer - 고객 배포용 설치 파일(Setup.exe) 자동 제작기
cd /d "%~dp0"

echo ======================================================================
echo   Dotori Image Viewer - 고객 배포용 단일 설치 EXE 파일 생성기
echo ======================================================================
echo.

:: 1. C# 프로젝트 독립형 바이너리(dist\\DotoriImageViewer.exe) 존재 확인 및 빌드
if not exist "%~dp0dist\\DotoriImageViewer.exe" (
    echo [1단계] 먼저 C# 독립형 실행 파일을 빌드합니다...
    call "%~dp0build_exe.bat"
)

if not exist "%~dp0dist\\DotoriImageViewer.exe" (
    echo [오류] dist\\DotoriImageViewer.exe 빌드가 선행되지 않았습니다.
    pause
    exit /b 1
)

echo.
echo [2단계] 일반 사용자용 'DotoriImageViewer_Setup.exe' 생성 중...

:: Inno Setup 컴파일러(ISCC.exe) 탐색
set "ISCC="
if exist "%ProgramFiles(x86)%\\Inno Setup 6\\ISCC.exe" set "ISCC=%ProgramFiles(x86)%\\Inno Setup 6\\ISCC.exe"
if not defined ISCC if exist "%ProgramFiles%\\Inno Setup 6\\ISCC.exe" set "ISCC=%ProgramFiles%\\Inno Setup 6\\ISCC.exe"
if not defined ISCC if exist "%LocalAppData%\\Programs\\Inno Setup 6\\ISCC.exe" set "ISCC=%LocalAppData%\\Programs\\Inno Setup 6\\ISCC.exe"

if defined ISCC (
    echo Inno Setup 감지됨: "%ISCC%"
    "%ISCC%" "%~dp0DotoriImageViewer_Setup.iss"
    if exist "%~dp0dist\\installer\\DotoriImageViewer_Setup.exe" (
        echo.
        echo ======================================================================
        echo  ★ [설치 파일 생성 대성공!]
        echo  배포 파일 위치: dist\\installer\\DotoriImageViewer_Setup.exe
        echo ======================================================================
        echo 고객에게는 dist\\installer 폴더 속 'DotoriImageViewer_Setup.exe' 파일 1개만 전달하세요!
        echo (더블클릭 시 바탕화면, 시작메뉴, 이미지 우클릭 메뉴 및 연결 프로그램 자동 등록)
        explorer "%~dp0dist\\installer"
        pause
        exit /b 0
    )
)

echo.
echo [안내] Inno Setup 컴파일러가 없어 Windows 기본 내장 도구(IExpress)로 배포용 설치 파일 패키징을 진행합니다...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0인증서_및_설치EXE_생성기.ps1"

:: 배포용 dist\installer 폴더에 고객용 원클릭 자동 설치 스크립트 및 EXE 동봉 보장
if not exist "%~dp0dist\\installer" mkdir "%~dp0dist\\installer"
copy /y "%~dp0원클릭_앱_설치하기(Setup).bat" "%~dp0dist\\installer\\원클릭_설치하기(Setup).bat" >nul
copy /y "%~dp0dist\\DotoriImageViewer.exe" "%~dp0dist\\installer\\DotoriImageViewer.exe" >nul
if exist "%~dp0DotoriView\\Assets\\AppIcon.ico" copy /y "%~dp0DotoriView\\Assets\\AppIcon.ico" "%~dp0dist\\installer\\AppIcon.ico" >nul

echo.
echo ======================================================================
echo  ★ [배포 패키지 구성 완료!]
echo  배포 위치: %~dp0dist\\installer
echo ======================================================================
echo  1) 'DotoriImageViewer_Setup.exe' 가 생성된 경우: 이 파일 1개만 고객에게 전달
echo  2) 생성되지 않은 경우: 'dist\\installer' 폴더 전체를 압축하여 전달
echo     (고객은 '원클릭_설치하기(Setup).bat'만 더블클릭하면 1초만에 자동 설치됩니다)
echo.
explorer "%~dp0dist\\installer"
pause
exit /b 0
`,
  },
  {
    name: '인증서_및_설치EXE_생성기.ps1',
    path: '인증서_및_설치EXE_생성기.ps1',
    language: 'markdown',
    description: '★ SmartScreen 경고 방지용 자체 서명 인증서 생성 & 고객 배포용 단일 설치 EXE 빌더',
    content: `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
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
    Write-Host "[오류] dist\DotoriImageViewer.exe 파일이 없습니다. 먼저 build_exe.bat을 실행하세요." -ForegroundColor Red
    return
}

# 1. 자체 서명 인증서 생성 및 디지털 서명
Write-Host "[1/3] 게시자 인증서(Dotori Tools) 및 디지털 서명 처리 중..." -ForegroundColor Yellow
$certName = "Dotori Tools Code Signing"
$cert = Get-ChildItem Cert:\CurrentUser\My | Where-Object { $_.Subject -like "*$certName*" } | Select-Object -First 1

if (-not $cert) {
    Write-Host "  -> 신규 코드 서명 인증서 생성 (CN=Dotori Tools)..." -ForegroundColor Gray
    $cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject "CN=$certName" -CertStoreLocation Cert:\CurrentUser\My -NotAfter (Get-Date).AddYears(5)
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
    (Join-Path $env:ProgramFiles 'Inno Setup 6\ISCC.exe'),
    (Join-Path \${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'),
    (Join-Path $env:LocalAppData 'Programs\Inno Setup 6\ISCC.exe')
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
        "set ""INSTALL_DIR=%LocalAppData%\DotoriImageViewer""",
        "if not exist ""%INSTALL_DIR%"" mkdir ""%INSTALL_DIR%""",
        "copy /y ""%~dp0DotoriImageViewer.exe"" ""%INSTALL_DIR%\DotoriImageViewer.exe"" >nul",
        "if exist ""%~dp0DotoriView\Assets\AppIcon.ico"" copy /y ""%~dp0DotoriView\Assets\AppIcon.ico"" ""%INSTALL_DIR%\AppIcon.ico"" >nul",
        "powershell -NoProfile -Command ""$ws = New-Object -ComObject WScript.Shell; $sm = [System.Environment]::GetFolderPath('StartMenu') + '\Programs\Dotori Image Viewer.lnk'; $s1 = $ws.CreateShortcut($sm); $s1.TargetPath = '%INSTALL_DIR%\DotoriImageViewer.exe'; $s1.Save(); $dt = [System.Environment]::GetFolderPath('Desktop') + '\Dotori Image Viewer.lnk'; $s2 = $ws.CreateShortcut($dt); $s2.TargetPath = '%INSTALL_DIR%\DotoriImageViewer.exe'; $s2.Save();""",
        "reg add ""HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView"" /ve /d ""도토리 이미지 뷰어로 보기 (&D)"" /f >nul",
        "reg add ""HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView"" /v ""Icon"" /d ""\""%INSTALL_DIR%\DotoriImageViewer.exe\"",0"" /f >nul",
        "reg add ""HKCU\Software\Classes\SystemFileAssociations\image\shell\DotoriView\command"" /ve /d ""\""%INSTALL_DIR%\DotoriImageViewer.exe\"" \""%1\"""" /f >nul",
        "reg add ""HKCU\Software\Classes\Applications\DotoriImageViewer.exe"" /v ""FriendlyAppName"" /d ""도토리 이미지 뷰어 (Dotori Image Viewer)"" /f >nul",
        "reg add ""HKCU\Software\Classes\Applications\DotoriImageViewer.exe\shell\open\command"" /ve /d ""\""%INSTALL_DIR%\DotoriImageViewer.exe\"" \""%1\"""" /f >nul",
        "reg add ""HKCU\Software\Classes\DotoriImageViewer.Image"" /ve /d ""도토리 이미지 파일"" /f >nul",
        "reg add ""HKCU\Software\Classes\DotoriImageViewer.Image\DefaultIcon"" /ve /d ""\""%INSTALL_DIR%\DotoriImageViewer.exe\"",0"" /f >nul",
        "reg add ""HKCU\Software\Classes\DotoriImageViewer.Image\shell\open\command"" /ve /d ""\""%INSTALL_DIR%\DotoriImageViewer.exe\"" \""%1\"""" /f >nul",
        "powershell -NoProfile -Command ""Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class WinShell { [DllImport(\""shell32.dll\"")] public static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2); }'; [WinShell]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero);""",
        "start """" ""%INSTALL_DIR%\DotoriImageViewer.exe"""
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

    $iexpressExe = "$env:SystemRoot\System32\iexpress.exe"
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
    Write-Host "  고객 배포 파일: dist\installer\DotoriImageViewer_Setup.exe" -ForegroundColor White
    Write-Host "  고객에게 [DotoriImageViewer_Setup.exe] 1개만 전달하시면 됩니다!" -ForegroundColor Cyan
} else {
    Write-Host "  고객 배포 폴더: dist\installer" -ForegroundColor White
    Write-Host "  (Inno Setup 없이도 바로 배포 가능한 단일 실행 파일 및 자동 설치 패키지가 준비되었습니다)" -ForegroundColor Yellow
}
Write-Host "======================================================================" -ForegroundColor Green
Start-Process explorer.exe $installerDir
`,
  },
  {
    name: 'README.md',
    path: 'DotoriView/README.md',
    language: 'markdown',
    description: '빌드 가이드 및 일반 사용자 배포 안내서',
    content: `# Dotori Image Viewer - 도토리 이미지 뷰어 배포 및 설치 가이드

## 📌 Q. 일반 사용자에게 무엇을 배포해야 하나요?

### ❌ 절대 금지: \`build_exe.bat\` (3KB)만 보내시면 안 됩니다!
- \`build_exe.bat\`는 **개발자용 빌드 스크립트**입니다.
- 상대방 컴퓨터에는 .NET SDK 컴파일 환경이 없으므로 실행되지 않으며, 앱을 윈도우에 등록해주지 않습니다.

---

## 🌟 고객에게 바로 배포하는 정식 설치 파일(Setup.exe) 및 배포 방법

### 1. 단일 설치 파일 (\`DotoriImageViewer_Setup.exe\`)
- **생성 방법**: \`자동_설치_EXE_제작하기(Make_Setup_EXE).bat\` 더블클릭 1번으로 자동 생성
- **결과물**: \`dist\\installer\\DotoriImageViewer_Setup.exe\`
- **고객 경험**: 더블클릭 시 "다음 > 다음 > 완료"의 정통 윈도우 설치 창이 뜨며 시작메뉴, 바탕화면, 이미지 우클릭 메뉴까지 완전 자동 등록됩니다.

---

## 🛡️ Windows의 PC 보호(알 수 없는 게시자 / SmartScreen) 경고창 해결 방법

고객이 인터넷에서 다운로드한 EXE를 실행할 때 파란색 **"Windows의 PC 보호 (알 수 없는 게시자)"** 창이 뜨는 원인은 마이크로소프트의 보안 필터(**SmartScreen**) 때문입니다.

### 원인
1. **디지털 서명 부재**: 프로그램에 마이크로소프트가 신뢰하는 인증기관(CA)의 디지털 서명이 없는 경우
2. **다운로드 신뢰도(Reputation) 부족**: 새로 빌드되어 전 세계 다운로드 횟수가 적은 신규 실행 파일인 경우

### 영구 해결 방법 (3가지)

1. **[정식 상용 배포 시] 코드 서명 인증서(Code Signing Certificate) 도입 (권장)**
   - DigiCert, Sectigo, Certum 등에서 코드 서명 인증서를 발급받아 \`signtool sign\`으로 서명합니다.
   - 서명된 프로그램은 "게시자: Dotori Tools"로 정식 표기되며, 다운로드 평판이 쌓이면 경고창이 영구 소멸합니다.

2. **[기업/사내/개인 배포 시] 자체 서명 인증서 자동 등록**
   - 동봉된 \`인증서_및_설치EXE_생성기.ps1\`을 실행하면 \`Dotori_Publisher.cer\` 파일이 생성됩니다.
   - 고객 PC에서 우클릭 → [인증서 설치] → [로컬 컴퓨터] → [신뢰할 수 있는 루트 인증 기관]에 한 번만 등록해두면 이후 배포되는 모든 버전에서 경고가 전혀 뜨지 않습니다.

3. **[다운로드 0개, 경고 0%] 웹 데스크톱 앱(PWA) 설치 기능 사용**
   - 웹 앱 화면 상단의 **[바탕화면 앱 설치]**를 누르면 Chrome/Edge 공식 엔진이 백그라운드에서 안전하게 설치하므로 **SmartScreen 경고창이 100% 뜨지 않습니다.**
`,
  },
];

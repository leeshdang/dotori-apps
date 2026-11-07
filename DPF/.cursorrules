# Dotori Tools Master Development & Release Rules

모든 AI 에이전트 및 IDE(Antigravity, Cursor, Windsurf, VS Code, GitHub Copilot, Cline 등)는 Dotori Tools 프로젝트 작업 시 아래 지침을 반드시 준수해야 합니다.

## 핵심 필수 규칙 1: Windows 배포 파일은 반드시 WebView2 기반 초경량(0.7MB~1.9MB) 빌드 필수
웹 기반 Dotori 패밀리 앱 12종(`D4kD`, `DSR`, `DMP`, `DCL`, `DJL`, `DGL`, `DMM`, `DVE`, `Dotori_QR`/`DQM`, `DZP`, `DCB`, `DFE`, `DCT`)의 Windows 배포용 설치 파일 빌드 시:
1. **절대 금지**: 무거운 Chromium 엔진이 포함된 `electron-builder`를 직접 실행하여 100MB+ 바이너리를 생성하는 것을 엄격히 금지합니다.
2. **필수 빌드 방식**: Microsoft Edge WebView2 런타임 호스트(DotoriHost) 기반의 초경량 단일 NSIS 인스톨러(0.7MB~1.9MB)로 빌드해야 합니다.
   - 실행 명령어: `npm run dist:win` (또는 `node scripts/build_win_webview2.cjs`)
   - 산출물: `Dotori-[앱이름]-win-x64.exe`
   - 저장 위치 (2곳 동시 저장 필수):
     - 로컬 릴리즈: `D:\dotoritools\[앱ID]\release\Dotori-[앱이름]-win-x64.exe`
     - 통합 패키지: `D:\Package\[앱별폴더]\Dotori-[앱이름]-win-x64.exe`
3. *(참고: `DIV`, `DDC`, `DSA`는 C# .NET 네이티브 앱으로 자체 초경량 컴파일 유지)*

## 핵심 필수 규칙 2: 4대 플랫폼 빌드 및 GitHub Release 자동 배포
앱 코드 수정(기능 추가, UI/UX 개선, 버그 픽스, 설정 변경 등) 작업이 완료된 후에는 반드시 다음을 자동으로 수행하고 결과를 리포팅해야 합니다:
1. **4대 플랫폼 설치/배포 파일 생성**:
   - **Windows x64**: `Dotori-[앱이름]-win-x64.exe` (WebView2 초경량 0.7~1.9MB)
   - **Linux**: `Dotori-[앱이름]-linux.AppImage`
   - **Android**: `Dotori-[앱이름].apk` (공식 키스토어 `dotori-release.jks` 서명 및 versionCode 판올림 필수)
   - **Web 버전**: `Dotori-[앱이름]-web.zip` (웹 브라우저 실행 번들)
   - 생성 산출물은 로컬 `./release/` 및 `D:\Package\[앱별폴더]\Dotori-*`에 동시 저장.
2. **GitHub Release (v1.0.0) 자동 Push & 대체**:
   - 대상 URL: `https://github.com/leeshdang/dotori-apps/releases/tag/v1.0.0`
3. **결과 리포팅**:
   - 플랫폼별 파일 크기, 버전, GitHub Release 업로드 상태 보고.

## 핵심 필수 규칙 3: Fresh white 테마 완벽 지원
- 햄버거 메뉴, 헤더, 팝업, 모달 등 모든 UI 요소는 `Fresh white` 테마 선택 시 산뜻한 화이트/슬레이트 계열 배경과 선명한 고대비 텍스트가 적용되어야 합니다.
- 텍스트가 배경에 묻혀 보이지 않는 현상이 발생하지 않도록 컴포넌트 레벨에서 철저히 스타일을 보장해야 합니다.

# Dotori Tools Master Rulebook: Build, Release & Packaging Standard (빌드·배포·패키징 마스터 규정)

모든 AI 에이전트 및 IDE는 도토리 툴즈(Dotori Tools) 프로젝트 작업 시 본 마스터 규정을 절대 최우선으로 준수해야 합니다.

---

## 1. [핵심 절대 규칙] Windows 12종 웹 패밀리 앱은 WebView2 기반 초경량 빌드 필수
- **대상 웹 패밀리 앱 (12종)**:
  `D4kD`, `DSR`, `DMP`, `DCL`, `DJL`, `DGL`, `DMM`, `DVE`, `Dotori_QR`/`DQM`, `DZP`, `DCB`, `DFE`, `DCT`
  *(참고: `DIV`, `DDC`, `DSA`는 C# .NET 네이티브 앱으로 자체 초경량 컴파일 유지)*
- **절대 금지**: 무거운 Chromium 엔진이 포함된 `electron-builder`를 직접 실행하여 100MB+ 바이너리를 생성하는 것을 엄격히 금지합니다.
- **필수 빌드 방식**: Microsoft Edge WebView2 런타임 호스트(DotoriHost) 기반의 초경량 단일 NSIS 인스톨러(**0.7MB ~ 1.9MB, 최대 3MB 이내**)로 빌드합니다.
  - 실행 명령어: `npm run dist:win` (또는 `node scripts/build_win_webview2.cjs`, `node D:/packing/build_single_webview2.cjs [앱ID]`)
  - 산출물: `Dotori-[앱이름]-win-x64.exe`
  - 저장 위치 (2곳 동시 저장 필수):
    1. 로컬 릴리즈: `D:\dotoritools\[앱ID]\release\Dotori-[앱이름]-win-x64.exe`
    2. 통합 패키지: `D:\Package\[앱별폴더]\Dotori-[앱이름]-win-x64.exe`
- **인터셉트 가드 (beforePack)**:
  - 각 앱의 `package.json`의 `build.beforePack`에 `scripts/electron_builder_guard.cjs`가 장착되어 있어, 터미널이나 에이전트가 `npx electron-builder --win`을 호출하더라도 자동으로 WebView2 빌더로 가로채기(Intercept)되어 0.8MB 인스톨러를 생성하고 무거운 Electron 빌드는 즉시 차단(`process.exit(0)`)됩니다.

---

## 2. OS별 표준 고정 파일명 규칙 (Mandatory Naming Rules)
모든 Dotori 패밀리 앱은 빌드 시 생성되는 산출물 파일명을 아래 표준 고정 규칙에 맞추어 생성해야 합니다. (가변 문자열이나 버전 번호는 파일명에 포함하지 않음)

- **Windows 설치 파일**: `Dotori-[앱이름]-win-x64.exe` (WebView2 초경량 NSIS)
- **Windows 무설치 파일**: `Dotori-[앱이름]-portable.zip`
- **Linux 실행 파일**: `Dotori-[앱이름]-linux.AppImage`
- **macOS 실행 파일**: `Dotori-[앱이름]-mac-universal.dmg`
- **Android 설치 파일**: `Dotori-[앱이름].apk`
- **Web 브라우저 번들**: `Dotori-[앱이름]-web.zip`

> **[앱이름] 표기 규칙**: 'Dotori'를 제외한 공식 식별 영문 명칭(CamelCase)
> - 예: `Dotori-ScreenRecorder-win-x64.exe`, `Dotori-ScreenRecorder.apk`
> - 예: `Dotori-Zip-win-x64.exe`, `Dotori-Zip.apk`
> - 예: `Dotori-4kDownloader-win-x64.exe`, `Dotori-4kDownloader.apk`
> - 예: `Dotori-VideoEditor-win-x64.exe`, `Dotori-VideoEditor.apk`

---

## 3. 4대 플랫폼 빌드 및 GitHub Release 배포 규정 (사용자 명시적 요청 시에만 수행)
- **자동 빌드 금지 원칙**: 단순 코드 수정, 기능 추가, UI 수정, 버그 픽스 작업 시 AI 에이전트가 임의로 또는 자동으로 빌드 및 릴리즈 배포를 수행해서는 절대로 안 됩니다.
- **실행 조건**: 반드시 사용자가 **"빌드해줘"**, **"전체 빌드해줘"**, **"배포해줘"**, **"깃허브에 올려줘"** 등 명시적으로 요청한 경우에만 빌드 및 배포 파이프라인을 가동합니다.

### 1) 빌드 요청 시 4대 플랫폼 산출물 생성 규격
1. **Windows x64**: `Dotori-[앱이름]-win-x64.exe` (WebView2 초경량 단일 NSIS)
2. **Linux**: `Dotori-[앱이름]-linux.AppImage` (x64 실행 파일)
3. **Android**: `Dotori-[앱이름].apk` (공식 release 키스토어 `dotori-release.jks` 서명 및 versionCode 증가 필수)
4. **Web 버전**: `Dotori-[앱이름]-web.zip` (웹 브라우저에서 바로 동작하는 HTML5/JS/CSS 번들 zip 파일)
- 산출물은 로컬 `./release/` 및 `D:\Package\[앱별폴더]\Dotori-*`에 동시 저장합니다.

### 2) 배포 요청 시 GitHub Release (v1.0.0) Push & 대체
- 사용자가 GitHub 릴리즈 업로드를 명시적으로 요청한 경우에만 수행합니다.
- 대상 릴리즈 저장소: `https://github.com/leeshdang/dotori-apps/releases/tag/v1.0.0`
- 배포 방식:
  - 기존에 동일 파일명의 Asset이 있을 경우: 해당 Asset 즉시 삭제(Delete) 후 최신 파일로 교체(Replace) 업로드.
  - 기존 파일이 없을 경우: 새 Asset으로 즉시 업로드(Upload).

### 3) 최종 결과 리포팅
- 플랫폼별 파일명 및 파일 크기(MB), 버전 정보(versionCode, versionName, 타임스탬프), GitHub Release 다운로드 상태 보고.

---

## 4. 전체앱 원클릭 마스터 패키징 및 배포 규정 (One-Click All-in-One Packaging)
사용자가 "전체앱 원클릭 패키징 해줘"라고 지시할 경우, 아래 3대 통합 마스터 패키지를 자동 생성하여 GitHub Release(v1.0.0)에 자동 push/대체합니다.

1. **Windows**: `Dotori-Master-Setup-win-x64.exe`
   - 모든 Windows 개별 인스톨러(`Dotori-*-win-x64.exe`)를 내장한 마스터 NSIS 인스톨러.
   - 실행 시 모든 앱을 개별 무인/연계 설치 및 업데이트하고 사용자 바탕화면에 `도토리툴즈` 폴더를 생성하여 모든 앱 바로가기 아이콘을 정갈하게 배치.
2. **Linux**: `Dotori-Master-Setup-linux.sh`
   - 모든 Linux 개별 AppImage(`Dotori-*-linux.AppImage`)를 내장한 마스터 번들 인스톨러.
   - 실행 시 `~/.local/share/dotori-tools`에 개별 설치/업데이트하고 바탕화면(`~/Desktop/도토리툴즈`) 폴더에 모든 실행 아이콘 배치.
3. **Android**: `Dotori-Master-Apps.zip`
   - 공식 키스토어로 릴리즈 서명된 모든 개별 APK(`Dotori-*.apk`)와 일괄 설치 스크립트(`install-all.bat` / `install-all.sh`)가 포함된 마스터 압축 패키지. 기존 설치된 앱 자동 덮어쓰기 업데이트 지원.

---

## 5. Android 공식 릴리즈 서명 키스토어 규정
향후 빌드하는 모든 Dotori Android 앱(APK)은 아래 원칙을 반드시 준수합니다:
- **공용 키스토어 파일**: `C:\Key_store\Dotori_keys\dotori-release.jks`
- **서명 정보 파일**: `C:\Key_store\Dotori_keys\keystore.properties` (storeFile, storePassword, keyAlias, keyPassword)
- **빌드 방식**: `assembleRelease`로 빌드하고 위 키스토어로 정식 서명된 APK만 배포. 새 키스토어를 따로 만들지 않고 동일한 키를 영구 사용.
- **서명 검증**: `apksigner verify` 통과 확인 후 `D:\Package\[앱별폴더]`에 복사.

---

## 6. 표준 타임스탬프 버전 포맷 및 자동 갱신 규정
모든 Dotori 패밀리 앱은 타임스탬프 기반의 표준 버전 표기법을 준수합니다:

```
[APP_PREFIX]-YYYYMMDD_HHMM
```
- 예시: `DZP-20261107_1530`, `DMP-20261107_1530`, `DSR-20261107_1530`
- **지정 약칭(Prefix) 표**:
  - `D4kD` (Dotori 4k Downloader)
  - `DSR` (Dotori Screen Recorder)
  - `DMP` (Dotori MP3 Player)
  - `DCL` (Dotori Chess Learning)
  - `DJL` (Dotori Janggi Learning)
  - `DGL` (Dotori Go-Learning)
  - `DMM` (Dotori Meme Maker)
  - `DVE` (Dotori Video Editor)
  - `DQM` / `Dotori_QR` (Dotori QR Maker)
  - `DZP` (Dotori Zip)
  - `DCB` (Dotori Clip Board)
  - `DFE` (Dotori File Explorer)
  - `DCT` (Dotori Capture)
  - `DIV` (Dotori Image Viewer)
  - `DDC` (Dotori Disk Check)
  - `DSA` (Dotori Search All)
- **빌드 시 자동 갱신**: Vite `define: { __APP_VERSION__: ... }` 또는 `version.json`을 통해 빌드 시 현재 일시로 자동 주입되며, 헤더 배지 및 About 모달에 동기화되어야 합니다.

---

## 7. 도토리 툴즈 프로젝트 및 작업 공간 경로 표준
- **소스코드 워크스페이스 표준 경로**: `D:\dotoritools\[앱ID]` (예: `D:\dotoritools\DZP`, `D:\dotoritools\DSR`)
- **배포 패키지 보관 경로**: `D:\Package\[앱별폴더]` (예: `D:\Package\Dotori_Zip`, `D:\Package\Dotori_Screen_Recorder`)
- **통합 패키징/스크립트 작업 경로**: `D:\packing\` (통합 마스터 빌더 및 공통 도구 관리)

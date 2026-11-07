# 🌰 Dotori Zip (DZP) - High-Performance Archive Manager

> **초고속 압축/압축해제 및 다국어 지원 아카이브 유틸리티**  
> 직관적이고 미려한 Dotori UI와 듀얼 테마(도토리 다크 / Fresh White)를 지원하는 고성능 압축 관리 도구입니다.

---

## 🚀 빠른 시작 및 개발 환경

### 필수 요구사항
- Node.js 18.0 이상
- npm 또는 yarn / pnpm

### 설치 및 로컬 실행
```bash
# 1. 의존성 패키지 설치
npm install

# 2. 브라우저 개발 모드 실행
npm run dev

# 3. Electron 데스크톱 앱 개발 모드 실행
npm run electron:start
```

---

## 🛠️ 빌드 시 주의사항 및 가이드 (Build Instructions)

### 1) Windows WebView2 초경량 빌드 (권장: 0.8MB 인스톨러)
Dotori 패밀리 앱은 무거운 100MB+ Electron 바이너리 대신, Microsoft Edge WebView2 기반의 초경량 단일 NSIS 설치 파일로 빌드하도록 표준화되어 있습니다.
```bash
# Windows 초경량 NSIS 단일 설치 파일 생성 (< 1MB)
npm run dist:win
```
*주의*: `npx electron-builder --win`을 실행하더라도 내장된 인터셉트 가드(`scripts/electron_builder_guard.cjs`)가 자동으로 WebView2 초경량 빌더로 전환하여 1MB 이하의 단일 인스톨러를 생성합니다.

### 2) 웹 브라우저 배포용 빌드
```bash
npm run build
```
빌드 결과물은 `dist/` 디렉토리에 정적 웹 파일(HTML/JS/CSS)로 생성됩니다.

---

## 📜 라이선스 (License)
Apache License 2.0  
누구나 자유롭게 개인, 기업, 관공서에서 무료로 사용, 수정 및 상업적 재배포가 가능합니다.

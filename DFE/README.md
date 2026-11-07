# 🌰 Dotori File Explorer (DFE) - Modern Multi-tab File Explorer

> **탭 브라우징 및 듀얼 패널을 지원하는 모던 파일 탐색기**  
> 미려한 도토리 시그니처 글래스모피즘 & Fresh White 듀얼 테마가 적용된 초경량 파일 관리 도구입니다.

---

## 🚀 빠른 시작 및 개발 환경

### 필수 요구사항
- Node.js 18.0 이상
- npm

### 설치 및 로컬 실행
```bash
# 1. 의존성 패키지 설치
npm install

# 2. 브라우저 개발 모드 실행
npm run dev

# 3. 데스크톱 앱 개발 모드 실행
npm run electron:dev
```

---

## 🛠️ 빌드 시 주의사항 및 가이드 (Build Instructions)

### 1) Windows WebView2 초경량 빌드 (< 1MB)
```bash
npm run dist:win
```
*산출물*: `release/Dotori-FileExplorer-win-x64.exe`

### 2) 웹 번들 빌드
```bash
npm run build
```

---

## 📜 라이선스 (License)
Apache License 2.0  

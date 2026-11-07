# 🌰 Dotori Capture (DCT) - Precision Screen Capture & Annotation

> **단축키 원클릭 영역 캡처, 스크롤 캡처 및 주석 편집 올인원 도구**  
> 캡처 즉시 편집, 블러(모자이크), 하이라이트 및 빠른 클립보드 복사를 제공합니다.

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
npm run electron:start
```

---

## 🛠️ 빌드 시 주의사항 및 가이드 (Build Instructions)

### 1) Windows WebView2 초경량 빌드 (< 2MB)
```bash
npm run dist:win
```
*산출물*: `release/Dotori-Capture-win-x64.exe`

### 2) 웹 번들 빌드
```bash
npm run build
```

---

## 📜 라이선스 (License)
Apache License 2.0  

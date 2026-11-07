# 🌰 Dotori Clip Board (DCB) - Smart Clipboard History Manager

> **작업 효율을 극대화하는 스마트 클립보드 히스토리 관리 도구**  
> 텍스트, 코드 조각, 이미지 기록을 실시간 추적하고 검색 및 분류를 지원하는 미려한 생산성 앱입니다.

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
*산출물*: `release/Dotori-ClipBoard-win-x64.exe` (0.8MB 미만)

### 2) 웹 번들 빌드
```bash
npm run build
```

---

## 📜 라이선스 (License)
Apache License 2.0  

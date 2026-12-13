# 🌰 Dotori Tools Open Source Monorepo

> **초경량·고성능 오픈소스 유틸리티 소프트웨어 컬렉션**  
> 전 세계 모든 개인, 기업, 관공서가 자유롭게 사용, 수정, 배포 및 상업적 활용을 할 수 있는 독립 오픈소스 프로젝트입니다.

---

## 📦 포함된 오픈소스 애플리케이션 목록 (10종)

| 앱 ID | 앱 이름 | 플랫폼 / 기술 스택 | 주요 기능 | 폴더 경로 |
| :---: | :--- | :--- | :--- | :--- |
| **DIV** | **Dotori Image Viewer** | C# .NET 8 / WPF & Web | 0.03초 초고속 이미지 뷰어, 필터 보정, 일괄 변환 및 EXIF 정보 | [`/DIV`](./DIV) |
| **DMP** | **Dotori MP3 Player** | React + Vite + WebView2 / Android | 10밴드 EQ, 오디오 FX, 싱크 가사 및 비주얼라이저 플레이어 | [`/DMP`](./DMP) |
| **D4kD** | **Dotori 4k Downloader** | React + Vite + WebView2 / Electron | 4K/8K 영상 및 고음질 MP3/M4A 무손실 다운로더 | [`/D4kD`](./D4kD) |
| **DSR** | **Dotori Screen Recorder** | React + Vite + WebView2 / Android | 워터마크·시간제한 없는 4K 60fps 화면 녹화, 웹캠 PiP & GIF 변환 | [`/DSR`](./DSR) |
| **DZP** | **Dotori Zip** | React + Vite + WebView2 | 광고 없는 멀티스레딩 초고속 압축 및 분할/AES-256 암호화 아카이버 | [`/DZP`](./DZP) |
| **DVE** | **Dotori Video Editor** | React + Vite + WebView2 / Android | 쇼츠, 릴스, 틱톡 특화 숏폼 컷 편집·필터·자막 에디터 | [`/DVE`](./DVE) |
| **DCB** | **Dotori Clip Board** | React + Vite + WebView2 | 복사 이력 보관, 코드 스니펫 금고 및 원클릭 텍스트 변환기 | [`/DCB`](./DCB) |
| **DCT** | **Dotori Capture** | React + Vite + WebView2 / Android | 고정밀 화면 캡처, 원클릭 클립보드 복사 및 주석/모자이크 에디터 | [`/DCT`](./DCT) |
| **DPS** | **Dotori PDF Studio** | React + Vite + WebView2 / Web | 서버 전송 없는 100% 로컬 오프라인 PDF 병합·분할·변환 스튜디오 | [`/DPS`](./DPS) |
| **DAN** | **Dotori All Note** | React + Vite + WebView2 / Linux / Web | HWP(5.0)·HWPX·Markdown·HTML·TXT 통합 편집·저장, 다중 탭, 100% 로컬 클린룸 문서 에디터 | [`/DAN`](./DAN) |

---

## 🛠️ 앱별 빌드 방법 요약 (Build Instructions)

### 1) Web / WebView2 기반 앱 (DMP, D4kD, DSR, DZP, DVE, DCB, DCT, DPS, DAN)
* **환경**: Node.js 18+, npm
* **설치**: 각 폴더로 이동 후 `npm install`
* **개발 실행**: `npm run dev`
* **Windows 초경량 단일 설치 파일 빌드**: `npm run dist:win` (WebView2 기반, 약 0.9MB ~ 2.0MB)

### 2) C# .NET 기반 네이티브 앱 (DIV)
* **환경**: .NET 8.0 SDK 이상, Visual Studio 2022
* **빌드**: `.sln` 파일을 Visual Studio에서 열거나 CLI 실행:
  ```bash
  dotnet build -c Release
  dotnet publish -c Release -r win-x64 --self-contained
  ```

---

## 📜 라이선스 및 이용 권리 (License & Rights)
본 저장소의 모든 소스코드는 **Apache License 2.0**으로 배포됩니다.

- **누구나 무료 이용**: 개인, 기업, 관공서 누구나 비용 지불 없이 무료로 사용할 수 있습니다.
- **수정 및 2차 배포 자유**: 소스코드를 수정하여 재배포할 수 있으며, 수정본에 대한 소스코드 공개 의무가 없습니다.
- **상업적 활용 가능**: 소스코드를 활용하여 상용 소프트웨어를 제작하거나 상업 활동을 할 수 있습니다.
- **면책 조항**: 재배포 및 활용 과정에서 발생하는 모든 법적/도의적 책임은 재배포한 자에게 있습니다.

---

## 🌰 공식 웹사이트 & 버그 리포트
- 공식 포털: [dotoritools.com](https://dotoritools.com)
- 버그 리포트: [Dotori Flow](https://dotori-flow.vercel.app/)
- 개발자 문의: `leeshdang@gmail.com`

# 🌰 Dotori Tools Open Source Monorepo

> **초경량·고성능 오픈소스 유틸리티 소프트웨어 컬렉션**  
> 전 세계 모든 개인, 기업, 관공서가 자유롭게 사용, 수정, 배포 및 상업적 활용을 할 수 있는 독립 오픈소스 프로젝트입니다.

---

## 📦 포함된 오픈소스 애플리케이션 목록

| 앱 ID | 앱 이름 | 플랫폼 / 기술 스택 | 주요 기능 | 폴더 경로 |
| :---: | :--- | :--- | :--- | :--- |
| **DIV** | **Dotori Image Viewer** | C# .NET 8 / WPF & Web | 초고속 이미지 뷰어, 폴더 탐색 및 EXIF 정보 | [`/DIV`](./DIV) |
| **DVE** | **Dotori Video Editor** | React + Vite + Web / Electron | 쇼츠, 릴스, 틱톡 특화 숏폼 비디오 편집기 | [`/DVE`](./DVE) |
| **DSA** | **Dotori Search All** | C# .NET 8 / WPF | 초고속 파일/폴더 실시간 색인 검색기 | [`/DSA`](./DSA) |
| **DDC** | **Dotori Disk Check** | C# .NET 8 / WPF | 트리맵 시각화 기반 초고속 디스크 용량 분석기 | [`/DDC`](./DDC) |
| **DZP** | **Dotori Zip** | React + Vite + WebView2 | 초고속 압축 및 압축 해제 아카이브 매니저 | [`/DZP`](./DZP) |
| **DCB** | **Dotori Clip Board** | React + Vite + WebView2 | 스마트 클립보드 히스토리 및 검색 도구 | [`/DCB`](./DCB) |
| **DFE** | **Dotori File Explorer** | React + Vite + WebView2 | 탭 브라우징 지원 모던 파일 탐색기 | [`/DFE`](./DFE) |
| **DCT** | **Dotori Capture** | React + Vite + WebView2 | 고정밀 화면 캡처, 스크롤 캡처 및 주석 에디터 | [`/DCT`](./DCT) |
| **DPF** | **Dotori PDF Studio** | React + Vite + WebView2 | 초경량 로컬 오프라인 PDF 올인원 유틸리티 (병합/분할/서명/압축) | [`/DPF`](./DPF) |

---

## 🛠️ 앱별 빌드 방법 요약 (Build Instructions)

### 1) Web / WebView2 기반 앱 (DVE, DZP, DCB, DFE, DCT, DIV-Web)
* **환경**: Node.js 18+, npm
* **설치**: 각 폴더로 이동 후 `npm install`
* **개발 실행**: `npm run dev`
* **Windows 초경량 단일 설치 파일 빌드**: `npm run dist:win` (WebView2 기반, 약 0.7MB ~ 1.9MB)

### 2) C# .NET 기반 네이티브 앱 (DIV, DSA, DDC)
* **환경**: .NET 8.0 SDK 이상, Visual Studio 2022
* **빌드**: 각 폴더의 `.sln` 파일을 Visual Studio에서 열거나 CLI 실행:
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

# Dotori Disk Check (DDC) 🌰

> **WizTree 스타일의 초고속 디스크 분석 및 공간 시각화 도구**  
> .NET 8 WPF 기반, 클린룸(Clean-room) 자체 구현으로 법적/라이선스 이슈가 전혀 없는 독립 오픈소스 소프트웨어입니다.

---

## 🌟 주요 기능

### 1. 드라이브 분석 및 고속 스캔
- **드라이브 선택**: C:, D:, E: 등 시스템에 마운트된 모든 로컬 및 외장 드라이브를 자동 감지
- **초고속 비동기 스캔 (`FastDiskScanner`)**:
  - Win32 `FindFirstFileExW` (`FIND_FIRST_EX_LARGE_FETCH` 및 `FindExInfoBasic`) 기반 고속 파일 시스템 탐색
  - 대용량 디스크의 수십만 개 파일을 UI 멈춤 없이 백그라운드에서 실시간 분석
  - 260자 이상 경로(`\\?\`) 및 Junction/심볼릭 링크 순환 참조 방지
  - 진행 상태 실시간 보고 (초당 처리 파일 수, 스캔된 크기, 소요 시간)

### 2. 폴더 크기 계산 및 계층적 통계
- 항목별 상세 정보 제공:
  - **폴더명/파일명** (아이콘 구분)
  - **전체 크기 (B, KB, MB, GB, TB)**
  - **파일 수**
  - **하위 폴더 수**
  - **비율(%)** (전체 드라이브 점유율 시각화 프로그레스 바)
  - **수정 일자**

### 3. 폴더 트리 구조 및 그리드 뷰
- **좌측 폴더 트리**: 계층적 디렉터리 탐색 및 가상화(`VirtualizingStackPanel`)
- **우측 용량 분석 Grid**: 현재 선택된 폴더 내 자식 항목들의 상세 크기 비교

### 4. 인터랙티브 Treemap 시각화 📊
- **Squarified Treemap 알고리즘**: Bruls, Huizing, van Wijk 알고리즘 기반 가로세로비(Aspect Ratio) 최적화 직사각형 분할
- **확장자/유형별 세련된 컬러 맵핑**:
  - 📁 폴더: 용량별 블루 그라데이션
  - 🎬 동영상: 바이올렛/퍼플 (`.mp4`, `.mkv`, `.avi` 등)
  - 🎵 오디오: 청록/시안 (`.mp3`, `.flac`, `.wav` 등)
  - 📦 압축파일: 앰버/오렌지 (`.zip`, `.7z`, `.rar` 등)
  - ⚡ 실행/바이너리: 에메랄드/그린 (`.exe`, `.dll` 등)
  - 🖼️ 이미지: 로즈/핑크 (`.png`, `.jpg`, `.webp` 등)
  - 📄 문서: 인디고 (`.pdf`, `.docx`, `.xlsx`, `.txt` 등)
- **인터랙티브 기능**:
  - 마우스 호버 시 툴팁(항목명, 용량, 점유율, 전체 경로) 및 하이라이트
  - 타일 클릭 시 해당 노드로 포커스 이동 (트리 & 그리드 양방향 동기화)

### 5. 정렬 및 필터링 기능
- **정렬**: 크기순, 이름순, 파일수순 (오름차순/내림차순)
- **필터**: 전체, 100MB 이상, 1GB 이상, 10GB 이상
- **실시간 이름 검색**: 텍스트 입력 즉시 항목 필터링

### 6. 상위 점유 항목 찾기 (Top 20 Mode) 🏆
- 드라이브 전체에서 가장 많은 용량을 차지하는 최상위 20개 폴더를 원클릭으로 추출

### 7. 파일 관리 및 안전한 삭제 지원 (우클릭 컨텍스트 메뉴)
- 📁 **파일 탐색기에서 열기** (`explorer.exe /select`)
- 📋 **전체 경로 복사**
- 🗑️ **휴지통으로 이동** (Windows Shell 안전 휴지통 이동)
- ⚠️ **영구 삭제** (되돌릴 수 없는 완전 삭제, 확인 다이얼로그 제공)

### 8. 세련된 모던 UI 및 다크 모드
- 기본 모던 다크 테마 적용
- 상단 토글 버튼을 통한 라이트 모드 / 다크 모드 즉시 전환 지원

---

## 🏗️ 아키텍처 및 설계 원칙

```text
DDC/
├── src/
│   ├── DDC.Core/                        # 핵심 비즈니스 로직 및 알고리즘
│   │   ├── Models/                      # DiskItem, DriveModel, ScanProgress 등
│   │   ├── Native/                      # Win32Api (FindFirstFileExW 등 P/Invoke)
│   │   ├── Services/                    # IDiskScanner, IDriveService, IFileOperationService
│   │   ├── Treemap/                     # SquarifiedTreemap 레이아웃 알고리즘 & 컬러 맵퍼
│   │   └── Utils/                       # ByteSizeFormatter
│   │
│   └── DDC.UI/                          # WPF 프레젠테이션 계층
│       ├── Controls/                    # DrawingVisual 기반 고성능 TreemapControl
│       ├── Converters/                  # Value Converters
│       ├── Services/                    # IThemeService (다크/라이트 테마 관리)
│       ├── Themes/                      # DarkTheme.xaml, LightTheme.xaml
│       ├── ViewModels/                  # CommunityToolkit.Mvvm 기반 MainViewModel
│       ├── Views/                       # MainWindow.xaml
│       └── App.xaml                     # Dependency Injection 컨테이너 (ServiceCollection)
│
└── tests/
    └── DDC.Tests/                       # 단위 테스트 (xUnit)
```

- **법적/라이선스 무결성**: 상용/외부 비공개 코드를 참조하지 않은 완전한 클린룸(Clean-room) 구현.
- **MVVM 패턴**: `CommunityToolkit.Mvvm` 기반 단방향/양방향 바인딩 및 RelayCommand.
- **Service 계층 분리**: 향후 `DotoriTools` 제품군(DSA, DDC 등) 공통 프레임워크로 손쉽게 통합 가능.
- **성능 및 메모리 최적화**: 가상화 뷰(`VirtualizingStackPanel`), `DrawingVisual` 직교 렌더링, 불필요한 GC 할당 최소화.

---

## 🚀 빌드 및 실행 방법

### 요구사항
- Windows 10 / 11
- .NET 8.0 SDK 이상

### 실행 명령
```powershell
# 프로젝트 디렉터리로 이동
cd D:/dotoritools/DDC

# 단위 테스트 실행
dotnet test

# DDC 애플리케이션 실행
dotnet run --project src/DDC.UI/DDC.UI.csproj
```

# Dotori Search All (DSA) 🌰🔍

**Everything** 스타일의 초고속 파일 검색 프로그램 (Windows C# .NET 8 / WPF)

---

## 📌 주요 특징 및 기능

1. **초고속 파일 인덱싱 (NTFS USN Journal & Fallback)**
   - 관리자 권한 실행 시 NTFS 볼륨의 `$UsnJrnl` 및 `FSCTL_ENUM_USN_DATA`를 직접 읽어 드라이브의 수백만 개 파일을 수 초 이내에 인덱싱합니다.
   - 일반 사용자 권한이거나 FAT32/exFAT/외장 드라이브인 경우에도 중단 없이 **멀티스레드 병렬 디렉토리 스캐너(Fallback)** 로 자동 전환되어 부드럽게 색인합니다.
   - 파일명, 확장자, 디렉토리 경로, 크기, 수정일 수집.

2. **실시간 검색 (Instant Search & No Freeze)**
   - 검색창 입력 즉시 결과가 갱신됩니다 (Enter 불필요).
   - 비동기 디바운스(Debounce) 및 `CancellationTokenSource` 적용으로 빠른 타이핑 시에도 UI 프리징이 전혀 없습니다.
   - 대소문자 무시 (OrdinalIgnoreCase).

3. **다양한 검색 옵션**
   - 확장자 검색: `*.zip`, `*.jpg`, `.pdf` 등
   - 와일드카드 검색: `*` 및 `?` 패턴 매칭
   - 다중 키워드 AND 검색: `dotori zip` 입력 시 두 단어를 모두 만족하는 파일 필터링

4. **가상화 그리드 및 정렬 (Virtualizing Grid)**
   - WPF UI 가상화(`VirtualizingStackPanel`)로 100만 개 이상의 검색 결과도 부드러운 60 FPS 스크롤 및 저메모리 유지.
   - 컬럼: **이름, 경로, 크기, 수정일**.
   - 컬럼 헤더 클릭 시 즉각적인 오름차순/내림차순 정렬 지원.

5. **마우스 우클릭 컨텍스트 메뉴**
   - **열기**: 기본 연결 프로그램으로 실행
   - **파일 위치 열기**: 윈도우 탐색기에서 해당 파일이 선택된 상태로 열기 (`explorer.exe /select`)
   - **전체 경로 복사** / **파일명 복사**
   - **속성**: Windows 네이티브 파일 속성 대화상자 표시 (`ShellExecuteEx`)

6. **Windows 테마 자동 연동 & 다크 모드**
   - Windows 시스템의 다크/라이트 테마 변경을 실시간 감지하여 자동 적용.
   - 설정 창에서 수동으로 [Windows 연동 / 다크 모드 / 라이트 모드] 선택 가능.

7. **사용자 설정**
   - Windows 시작 시 자동 실행 (레지스트리 Run 키 등록/해제)
   - 제외 폴더 설정 (기본값: `$Recycle.Bin`, `System Volume Information` 등 추가/삭제 가능)
   - 인덱스 즉시 재생성 버튼 제공.

8. **법적 및 라이선스 안전성**
   - Everything의 비공개 바이너리나 역공학 코드를 일체 사용하지 않고, Microsoft의 공식 Win32 API 및 .NET 8 BCL 표준 명세에 기반하여 자체 작성되었습니다.

---

## 📂 프로젝트 아키텍처

```
D:\dotoritools\DSA\
├── DSA.sln
├── src/
│   ├── DSA.Core/                  # 핵심 인덱싱/검색 엔진 라이브러리 (UI 무의존)
│   │   ├── Indexing/
│   │   │   ├── NtfsUsnIndexer.cs          # NTFS USN 저널 기반 초고속 인덱서
│   │   │   ├── FallbackTraverseIndexer.cs # 멀티스레드 병렬 디렉토리 스캐너
│   │   │   └── IndexManager.cs            # 인덱싱 오케스트레이션 및 상태 관리
│   │   ├── Search/
│   │   │   └── SearchEngine.cs            # 병렬 처리, 와일드카드/확장자 고속 검색기
│   │   ├── Native/
│   │   │   └── Win32Api.cs                # FSCTL/USN 및 ShellExecute P/Invoke
│   │   ├── Models/
│   │   │   ├── FileItem.cs                # 메모리 최적화 파일 엔티티
│   │   │   └── AppSettings.cs             # 설정 데이터 모델
│   │   └── Settings/
│   │       └── SettingsManager.cs         # JSON 저장 및 레지스트리 자동실행 제어
│   │
│   └── DSA.UI/                    # WPF 기반 데스크톱 애플리케이션
│       ├── ViewModels/
│       │   ├── MainViewModel.cs           # 메인 검색 화면 뷰모델
│       │   ├── SettingsViewModel.cs       # 설정창 뷰모델
│       │   └── ViewModelBase.cs           # INotifyPropertyChanged 베이스
│       ├── Views/
│       │   └── SettingsWindow.xaml        # 설정 대화상자
│       ├── Themes/
│       │   ├── DarkTheme.xaml             # 다크 모드 리소스
│       │   ├── LightTheme.xaml            # 라이트 모드 리소스
│       │   └── ThemeManager.cs            # 시스템 테마 실시간 연동
│       ├── Helpers/
│       │   ├── RelayCommand.cs            # ICommand 구현체
│       │   ├── ShellHelper.cs             # 탐색기/속성창/클립보드 연동
│       │   └── Converters.cs              # XAML 바인딩 컨버터
│       ├── MainWindow.xaml                # 가상화 그리드 & 상단 검색창 UI
│       └── App.xaml
│
└── tests/
    └── DSA.Tests/
        └── SearchEngineTests.cs           # 100만 건 검색 성능 및 와일드카드 단위 테스트
```

---

## 🚀 빌드 및 실행 방법

### 요구 사항
- Windows 10 / 11
- .NET 8.0 SDK

### 실행 명령어
```bash
# 솔루션 빌드
dotnet build

# 단위 및 100만 건 성능 테스트 실행
dotnet test

# 프로그램 실행
dotnet run --project src/DSA.UI/DSA.UI.csproj
```

*팁: NTFS 드라이브의 USN 저널을 직접 읽는 최고 속도를 체감하려면 터미널이나 프로그램을 **'관리자 권한으로 실행'** 하세요.*

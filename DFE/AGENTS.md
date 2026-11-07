# Dotori Tools Master Rulebook: UX/UI, Family Look & Branding Standard (디자인·UI/UX·브랜딩 마스터 규정)

모든 AI 에이전트 및 IDE는 도토리 툴즈(Dotori Tools) 애플리케이션 개발, UI 설계 및 컴포넌트 수정 시 본 마스터 규정을 절대 최우선으로 준수해야 합니다.

---

## 1. 듀얼 테마 시스템 (도토리 다크 테마 vs Fresh white 프리미엄 라이트 테마)
모든 Dotori 패밀리 앱은 사용자가 언제든지 전환할 수 있는 **2대 테마 시스템**을 필수로 지원해야 합니다.

### 1) 도토리 테마 (`dotori` - 시그니처 다크 글래스모피즘)
- **Base Background**: 다크 베이스 `#0A0A0F` 또는 `#090A10`
- **Mesh Glow Effect**: 멀티 포인트 Radial Gradient 글로우 효과 적용 (Indigo `#4F46E5`, Violet `#7C3AED`, Pink `#DB2777`, Blue `#2563EB`)
- **Card & Panel Surface**: 반투명 글래스모피즘 `bg-[#12131D]/90`, 외곽선 `border-white/10`, 배경 블러 `backdrop-blur-xl`
- **Accent Gradients**: Primary CTA 및 강조는 핑크~인디고~스카이 그라디언트 (`from-pink-500 via-indigo-500 to-sky-500`)

### 2) Fresh white 테마 (`fresh-white` - 프리미엄 라이트 테마)
- **Base Background**: 깨끗하고 산뜻한 소프트 화이트 `#F8FAFC` (슬레이트 50)
- **Card & Panel Surface**: 반투명 화이트 글래스모피즘 `bg-white/95`, 섬세한 외곽선 `border-slate-200/80`, 부드러운 입체 그림자 `shadow-xl shadow-slate-200/50`
- **Typography (가독성 필수)**: 주 텍스트는 짙은 슬레이트 `#0F172A`, 보조 텍스트는 `#475569` (슬레이트 600)
- **Accent Gradients**: 도토리 고유의 핑크~인디고 그라디언트(`from-pink-500 to-indigo-600`) 포인트를 유지하여 브랜드 아이덴티티 일관성 보장.

### 3) CSS 및 컴포넌트 레벨 스타일링 보장 규칙 (★ 필수 주의)
- **CSS 파싱 에러 방지**: `[data-theme="fresh-white"]` 하위 선택자에 슬래시나 특수문자가 들어간 클래스(예: `.bg-[#12131D]/95`)를 콤마로 직접 나열하면 브라우저 CSS 파서가 규칙 블록 전체를 무효화하여 배경이 검은색 그대로 남고 글자만 검은색으로 변해 글자가 사라지는 버그가 발생합니다.
- **스타일링 원칙**:
  - `src/index.css`에서는 속성 부분 일치 선택자(`[class*="bg-[#12"]`, `[class*="bg-[#09"]`)를 사용합니다.
  - **컴포넌트(Header, HamburgerMenu, Toolbar 등) JSX 레벨에서 `theme === 'fresh-white'`에 따라 직접 스타일 클래스를 분기 적용**하여 어떠한 환경에서도 텍스트와 배경의 선명한 대비를 100% 보장해야 합니다.
- **테마 전환 및 영구 보존**:
  - `localStorage.setItem('dotori_theme', theme)`로 브라우저/로컬 저장소에 영구 보존.
  - `document.documentElement.setAttribute('data-theme', theme)`를 통해 새로고침 없이 전체 인터페이스 즉시 반응.

---

## 2. 7대 필수 햄버거 메뉴 표준 (Top-Left Hamburger Menu)
모든 Dotori Tools 앱의 좌측 상단 햄버거 메뉴(`[≡]`)를 클릭했을 때 열리는 드롭다운/사이드 메뉴에는 아래 **7가지 필수 항목**이 반드시 순서대로 포함되어야 합니다:

| 순서 | 메뉴명 | 연결 대상 / 동작 | 세부 규격 |
| :---: | :--- | :--- | :--- |
| **1** | **dotoritools.com** | 외부 브라우저 새 창 (`https://dotoritools.com`) | 공식 포털 바로가기 (Globe 아이콘) |
| **2** | **celebmypet.com** | 외부 브라우저 새 창 (`https://celebmypet.com`) | 셀럽마이펫 바로가기 (Heart 아이콘) |
| **3** | **테마 선택** | 앱 내 테마 즉시 전환 (세그먼트 토글) | `Palette` 아이콘 + `[도토리]`, `[Fresh white]` 2버튼 세그먼트 토글 |
| **4** | **이용 약관 및 저작권 고지** | 앱 내 모달 팝업 열기 | 필수 고지 전문 상시 열람 모달 연결 |
| **5** | **버그 리포팅** | 외부 브라우저 새 창 (`https://dotori-flow.vercel.app/`) | Dotori Flow 버그 접수 페이지 연결 |
| **6** | **About (앱 정보)** | 앱 내 모달 팝업 열기 | 공식 로고, 앱 이름+배지, 동적 버전 배지, **개발자 : leeshdang@gmail.com** |
| **7** | **프로그램 닫기** | 데스크톱 앱 종료 / 창 닫기 | 확인창(`window.confirm`) 후 안전하게 프로그램 종료 (`window.close()`) |

---

## 3. 공통 헤더 레이아웃 & 시그니처 컴포넌트
모든 앱 상단 헤더(`h-16 px-4 flex items-center justify-between`)는 통일된 레이아웃을 제공합니다:

1. **좌측 브랜드 영역**:
   - 햄버거 메뉴 버튼 (`[≡]`)
   - 도토리 마스터 아이콘 뱃지: 핑크~인디고 그라디언트 테두리가 들어간 둥근 사각 뱃지 내 공식 도토리 아이콘(`icon.png`)
   - 앱 타이틀 (`Dotori <AppName>`) & 공식 약칭 태그 배지 (예: `DZP`, `DMP`, `DSR`)
   - 동적 빌드 버전 배지 (`font-mono text-[10px] px-2 py-0.5 rounded-full`)
2. **우측 컨트롤 영역**:
   - **스마트폰 프레임 뷰 토글**: 스마트폰 화면 시뮬레이션(`Smartphone` 아이콘)과 와이드 뷰(`Monitor` 아이콘) 간 원클릭 전환
   - **상태 알림 필 (Status Pill)**: 애니메이션 펄스 점으로 현재 엔진/작업 상태 표시
   - **글로벌 4개 국어 선택기 (Language Selector)**: 한국어(KO), English(EN), 日本語(JA), 中文(ZH) 즉시 전환 드롭다운
   - **Primary CTA 버튼**: 도토리 시그니처 핑크/인디고 그라디언트 강조 버튼

---

## 4. 글로벌 4개 국어 다국어 기본 지원 원칙
모든 Dotori Tools 앱은 전 세계 사용자를 위해 **4개 국어를 필수로 지원**합니다:
1. **필수 지원 언어**:
   - 한국어 (Korean / ko) - 기본 언어
   - 영어 (English / en)
   - 일본어 (Japanese / ja)
   - 중국어 간체 (Chinese / zh)
2. **설치 단계 언어 선택 (Windows NSIS)**:
   - NSIS 인스톨러 실행 시 언어 선택 다이얼로그(한국어/영어/일본어/중국어)를 제공하여 사용자가 고른 언어로 초기 실행되도록 연동.
3. **인앱 다국어 전환**:
   - 헤더 또는 햄버거 메뉴에서 언어 변경 시 새로고침 없이 모든 텍스트가 즉각 변경.
   - 선택값은 `localStorage.setItem('dotori_lang', lang)`에 영구 저장.
   - `src/i18n/translations.ts` 사전을 체계적으로 구축하여 다국어 키 기반으로 렌더링.

---

## 5. 공식 브랜딩 아이콘 규정 & Windows 작업표시줄 아이콘 보장
- **마스터 아이콘 소스 경로**: `G:\내 드라이브\Image_260618\DotoriTools_image\google-play-icon-white-512x512.png`
- **Windows 실행 중 작업표시줄(Taskbar) 및 타이틀바 도토리 아이콘 필수 보장**:
  1. **AppUserModelId 설정**: Windows에서 실행 시 임의의 기본 Electron 아이콘이 노출되는 것을 방지하기 위해 메인 프로세스 시작 시 `app.setAppUserModelId('com.dotori.<appName>')`를 반드시 호출.
  2. **BrowserWindow icon 옵션**: 창 생성 시 `new BrowserWindow({ icon: iconPath, ... })`에 도토리 아이콘 경로(`build/icon.ico` 또는 `build/icon.png`)를 명시 전달.
  3. **패키징 파일 포함**: `package.json`의 `files`에 `build/icon.png`, `build/icon.ico`를 포함하여 패키징 후에도 누락 방지.
  4. **NSIS 설치/제거 아이콘**: `installerIcon`, `uninstallerIcon` 경로를 `build/icon.ico`로 명시.
- **빌드 후 5대 아이콘 검증 필수**:
  1. 단일 설치 파일(.exe) 아이콘
  2. 바탕화면 바로가기 아이콘
  3. 설치 폴더 내 실행 파일 아이콘
  4. 앱 실행 시 좌측 상단 타이틀바 아이콘
  5. 앱 실행 시 Windows 하단 작업 표시줄(Taskbar) 아이콘

---

## 6. 필수 이용 약관 및 저작권 고지 규정 (Terms of Service & Copyright Notice)
1. **첫 실행 필수 동의 모달**:
   - 앱 최초 설치/실행 시, 메인 기능 진입 전에 반드시 [이용 약관 및 저작권 고지] 모달을 띄워 동의를 받아야 메인 화면에 진입 가능.
   - 동의 여부는 `localStorage.setItem('dotori_terms_agreed', 'true')`에 영구 보존.
2. **상시 열람 보장**:
   - 햄버거 메뉴 4번 항목을 통해 언제든지 고지 전문을 다시 열람 가능.
3. **개인정보 및 이용 데이터 완전 미수집 원칙 (Strict Zero Data Collection - 필수)**:
   - Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 저장하지 않습니다.
   - 파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 악성코드 및 앱 본연의 기능과 무관한 코드가 전혀 포함되어 있지 않으며, 광고/스폰서 유도, 타 프로그램 설치 유도, 라이선스 침해 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.
   - 네트워크 및 저장소 접근은 앱 본연의 기능 수행을 위한 최소한의 권한만을 사용합니다.

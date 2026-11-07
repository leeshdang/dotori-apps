# 🌰 Dotori Video Editor (DVE)

> **TikTok, Instagram Reels, YouTube Shorts를 위한 차세대 숏폼 비디오 에디터**  
> Dotori Tools 패밀리 룩(D4kD, Dotori_QR) 디자인 시스템을 완벽하게 계승한 올인원 크리에이터 툴입니다.

---

## 🚀 빠른 시작 가이드 (Quick Start)

### 1. 개발 서버 실행
```bash
npm install
npm run dev
```
브라우저에서 `http://localhost:5174/` 로 접속합니다.

### 2. 프로덕션 빌드
```bash
npm run build
npm run preview
```

---

## 🎬 핵심 기능 (Core Features)

### 1. 기본 편집 (Basic Editing)
- **자르기 (Trim / Split)**: 시작/종료 슬라이더 및 재생헤드 기준 원클릭 구간 분할.
- **재생 속도 (Speed)**: 0.25x / 0.5x (슬로모션), 1.0x (표준), 1.5x / 2.0x (배속), 3.0x (타임랩스).
- **회전 & 반전 (Transform)**: 90도 회전, 좌우 반전(Flip H), 상하 반전(Flip V).
- **SNS 화면 비율 규격**: 9:16 (Shorts/Reels/TikTok), 1:1 (Insta Feed), 16:9 (Landscape), 4:5 (Portrait).
- **음량 조절**: 원본 오디오 음량 0% ~ 100% 미세 조절.

### 2. 필터 & 시네마틱 효과 (Filters & Visual Effects)
- **LUT & 스타일 프리셋**:
  - `사이버펑크 네온 (Cyberpunk)`: 네온 마젠타 & 시안 채도 부스트
  - `레트로 VHS (Retro VHS)`: Y2K 빈티지 스캔라인, 노이즈, 타임코드 오버레이
  - `시네마틱 골드 (Cinematic)`: 영화 같은 깊은 명암비와 골드 톤
  - `파스텔 감성 (Pastel)`: 부드럽고 따뜻한 일상 브이로그 색감
  - `모노크롬 흑백 (B&W)`: 클래식 흑백 필름 톤
  - `비비드 썸머 (Vivid)`: 강렬한 컬러감
  - `글리치 웨이브 (Glitch)`: 실시간 디지털 왜곡
  - `필름 그레인 (Film Grain)`: 입체적인 아날로그 필름 입자
  - `비네트 포커스 (Vignette)`: 주변부 음영으로 피사체 집중
- **정밀 색감 보정 슬라이더**: 밝기(Brightness), 대비(Contrast), 채도(Saturation), 따뜻함(Warmth), 블러(Blur).

### 3. 자막 & 텍스트 (Dynamic Subtitles & AI Captions)
- **AI 음성인식 (STT) 자동 자막**: Web Speech API 기반으로 말소리를 자동 인식하여 타임코드에 맞게 자막 생성.
- **다양한 폰트 지원**: Pretendard, Black Han Sans, Do Hyeon, Jua, 나눔손글씨, Bangers, Montserrat.
- **애니메이션 자막 효과**: Pop Zoom, Fade In, Slide Up, Typewriter (실시간 타이핑), Bounce, Neon Glow.
- **가독성 최적화**: 텍스트 외곽선(Stroke) 두께/색상 및 배경 음영 박스 지원.
- **드래그 이동**: 캔버스에서 마우스/터치로 원하는 위치로 자유롭게 이동.

### 4. 오디오 & 보이스오버 (Audio & Voiceover)
- **마이크 더빙 녹음 (Voiceover)**: 영상을 시청하면서 브라우저 마이크로 실시간 나레이션 녹음 후 즉시 타임라인 삽입.
- **무료 BGM 음원 라이브러리**: 감성 Lo-Fi, 업비트 팝, 80s 신스웨이브 음원 및 내 오디오 파일(MP3/WAV) 추가 지원.
- **페이드 효과**: 페이드 인(Fade In) 및 페이드 아웃(Fade Out) 슬라이더.

### 5. 숏폼 템플릿 (One-Click Templates)
- **Vlog**: 감성 브이로그 프리셋 (파스텔 톤 + 감성 타이포그래피 + Lo-Fi BGM)
- **Dance Challenge**: 숏폼 댄스 챌린지 (사이버펑크 네온 + 바운스 텍스트 + 1.25배속)
- **Review**: 제품 언박싱 & 리뷰 (비비드 톤 + 타이프라이터 자막)
- **Retro VHS**: 90년대 Y2K 레트로 감성
- **Smart Quote**: 1분 지식 & 동기부여 명언

### 6. 스티커 & 애니메이션 (Stickers)
- 트렌드 숏폼 이모지(🔥, ✨, ☕️, ⚡️, 📦, 💡, 🌰 등) 및 배지(POV, SUBSCRIBE, VIRAL, OMG).
- 크기 조절, 회전 각도, 애니메이션(Pulse, Bounce, Spin, Float).

### 7. 그린스크린 크로마키 (Chroma Keying)
- 초록색/파란색 배경 투명화 제거 알고리즘.
- 색상 일치 허용치(Similarity) & 외곽선 부드러움(Smoothness) 조절.
- 가상 배경 교체 (사이버펑크 룸, 네온 선셋, 딥 스페이스, 모던 스튜디오).

### 8. SNS 최적화 내보내기 & 공유 (Export & Share)
- **플랫폼 규격 원클릭 렌더링**: TikTok, Instagram Reels, YouTube Shorts, Instagram Feed.
- **초고속 클라이언트 렌더링**: Canvas + MediaRecorder API 기반 고품질 WebM/MP4 비디오 다운로드.
- **SNS 업로드 헬퍼**: 추천 해시태그 원클릭 복사 & 플랫폼 웹 업로드 페이지 바로가기.

### 9. 모바일 폰 프레임 & PC 연동
- **폰 모드 ON**: 실제 스마트폰(아이폰 목업) 화면 크기 비율로 숏폼 편집 미리보기.
- **스튜디오 뷰**: 데스크톱 정밀 편집용 와이드 뷰.
- **프로젝트 백업/복원**: `.dve` 파일로 프로젝트 저장 및 불러오기 지원 (PC에서 작업 후 모바일로 이어서 작업 가능).
- **즉석 카메라 촬영**: 스마트폰/웹캠으로 즉석 촬영 후 바로 타임라인으로 가져오기.

---

## 🎨 Dotori Tools 패밀리 룩 디자인 시스템
- **메인 컬러**: Acorn Nut (`#ec4899`, `#6366f1`, `#38bdf8`) 그라디언트 & 다크 백그라운드 (`#090a10`, `#141420`).
- **글래스모피즘**: 블러 백드롭 패널 (`backdrop-blur-xl`, `border-white/10`).
- **헤더 메뉴**: D4kD, Dotori_QR과 동일한 햄버거 드롭다운 및 패밀리 앱 상호 연동 메뉴.
- **버전 태그**: `DVE_YYYYMMDD_HHMM` 빌드 버전 뱃지.

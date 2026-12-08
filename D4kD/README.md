# Dotori 4k Downloader

Windows 데스크톱 앱 (Electron + React + yt-dlp).

## 개발
```
npm install
npm run electron:start
```

## 설치 파일(.exe) 빌드
```
npm run electron:build:win
```
결과물: `release/` 폴더의 NSIS 설치 프로그램.

## 옵션
- `D4KD_COOKIES_FROM_BROWSER=chrome` : 로그인이 필요한 영상용 (기본값 꺼짐)

법적 고지/라이선스는 [LICENSE-NOTICE.md](LICENSE-NOTICE.md) 참고.

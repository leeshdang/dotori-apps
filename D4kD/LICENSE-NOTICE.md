# Third-party licenses & legal notice

## 법적 고지 (Legal)
- 이 앱은 사용자가 **권리를 가진 콘텐츠**(본인 업로드, CC 라이선스, 저작권자 허락 등)를 저장하는 용도로만 사용해야 합니다.
- YouTube 서비스 약관은 허가 없는 다운로드를 금지합니다. 한국 저작권법상 무단 복제는 사적 이용 범위를 넘으면 책임이 생길 수 있습니다.
- 개발자는 사용자의 오·남용에 책임지지 않습니다. 상용 배포 시 법률 전문가 검토를 권장합니다.

## 번들 구성요소
| 구성요소 | 라이선스 |
|---|---|
| Electron | MIT |
| yt-dlp (youtube-dl-exec 가 내려받는 바이너리) | Unlicense |
| youtube-dl-exec | Unlicense |
| Express | MIT |
| React / React DOM | MIT |
| lucide-react | ISC |
| motion | MIT |
| Tailwind CSS | MIT |
| FFmpeg (ffmpeg-static 패키지가 제공하는 바이너리) | GPL-3.0-or-later (소스: https://ffmpeg.org/ , https://github.com/eugeneware/ffmpeg-static) |

FFmpeg 는 GPL 로 배포되는 별도 실행 파일(ffmpeg.exe)이며, 영상과 음성을 MP4 로 합치는 용도로만 외부 프로세스로 호출합니다. 재배포 시 GPL 조건(라이선스 고지 및 소스 제공 안내)을 지켜야 합니다.

Electron 은 Chromium 등 추가 라이선스(LICENSES.chromium.html)를 배포물에 포함하므로 삭제하지 마세요.

## GPL (FFmpeg) 소스 제공 안내
본 앱에 포함된 FFmpeg 는 GPL 로 배포됩니다. 해당 소스 코드는 https://ffmpeg.org/ 및 https://github.com/eugeneware/ffmpeg-static 에서 받을 수 있습니다. 앱 자체 코드는 FFmpeg 를 별도 프로세스로만 호출합니다.

## 상표
YouTube 는 Google LLC 의 상표입니다. 본 앱은 YouTube/Google 과 제휴·승인 관계가 없습니다.

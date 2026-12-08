/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

export type Language = 'ko' | 'en' | 'ja' | 'zh';

export interface Translations {
  appName: string;
  subtitle: string;
  selectLang: string;
  termsTitle: string;
  termsNotice: string;
  openNewWindow: string;
  statusRecording: string;
  statusReady: string;
  selectMode: string;
  linkMode: string;
  systemMode: string;
  systemInfoTitle: string;
  systemInfo1: string;
  systemInfo2: string;
  linkPlaceholder: string;
  linkDesc: string;
  startCapture: string;
  stopCapture: string;
  downloading: string;
  downloadBtn: string;
  saveFolder: string;
  recordedTracks: string;
  noTracks: string;
  clearAll: string;
  aboutTitle: string;
  aboutDesc: string;
  aboutDev: string;
  termsAgree: string;
  agreeAndStart: string;
  errBrowserNoCapture: string;
  errNoAudioSelected: string;
  errPermissionDenied: string;
  errDownloadFailed: string;
  capturedTrack: string;
}

export const translations: Record<Language, Translations> = {
  ko: {
    appName: "Dotori 4k Downloader",
    subtitle: "실시간 스마트폰 및 시스템 오디오 다이렉트 캡처 엔진",
    selectLang: "언어 선택",
    termsTitle: "이용 안내 및 저작권 고지",
    termsNotice: "본인이 저작권을 보유했거나 다운로드가 허용된 콘텐츠에만 사용하세요.\n\n저작권자의 허락 없는 다운로드는 저작권법 및 YouTube 서비스 약관에 위배될 수 있으며, 모든 책임은 사용자에게 있습니다.",
    openNewWindow: "새 창에서 실행하기",
    statusRecording: "오디오 캡처 중...",
    statusReady: "캡처 대기 상태",
    selectMode: "캡처 방식 선택",
    linkMode: "링크로 받기",
    systemMode: "시스템 오디오 모드",
    systemInfoTitle: "시스템 오디오 모드 안내",
    systemInfo1: "1. [캡처 시작]을 누르면 나타나는 팝업에서 녹음하려는 음악 탭이나 전체화면을 선택하세요.",
    systemInfo2: "2. 팝업 하단의 '시스템 오디오 공유' 또는 '탭 오디오 공유'를 체크하셔야 디지털 음원이 무손실로 직접 캡처됩니다.",
    linkPlaceholder: "YouTube, 인스타그램 등 오디오/비디오 링크 주소 붙여넣기 (Ctrl + V)",
    linkDesc: "최고 음질 320kbps MP3 또는 원본 비디오를 고속으로 추출하여 저장합니다.",
    startCapture: "캡처 시작",
    stopCapture: "캡처 중지",
    downloading: "고속 다운로드 중...",
    downloadBtn: "다운로드 시작",
    saveFolder: "자동 저장 위치:",
    recordedTracks: "캡처 및 다운로드 기록",
    noTracks: "아직 다운로드되거나 캡처된 트랙이 없습니다.",
    clearAll: "전체 삭제",
    aboutTitle: "앱 정보",
    aboutDesc: "Dotori 4K Downloader는 고음질 오디오 및 비디오를 간편하게 캡처·추출하는 스마트 미디어 툴입니다.",
    aboutDev: "개발자: leeshdang@gmail.com",
    termsAgree: "위 이용 약관 및 저작권 고지 사항을 확인하였으며 이에 동의합니다.",
    agreeAndStart: "동의하고 시작하기",
    errBrowserNoCapture: "이 브라우저는 시스템/탭 오디오 캡처를 지원하지 않습니다. (PC 크롬/사파리/엣지 권장)",
    errNoAudioSelected: "시스템 오디오 스트림이 선택되지 않았습니다. 팝업 하단의 '오디오 공유'를 꼭 체크해 주세요.",
    errPermissionDenied: "권한 요청이 거부되었거나 취소되었습니다.",
    errDownloadFailed: "다운로드에 실패했습니다.",
    capturedTrack: "캡처 트랙"
  },
  en: {
    appName: "Dotori 4k Downloader",
    subtitle: "Real-time System Audio & Media Direct Capture Engine",
    selectLang: "Select Language",
    termsTitle: "Terms of Use & Copyright Notice",
    termsNotice: "Use only for content for which you own the copyright or have explicit permission to download.\n\nUnauthorized downloading may violate copyright laws and service terms, and full responsibility lies with the user.",
    openNewWindow: "Open in New Window",
    statusRecording: "Recording Audio...",
    statusReady: "Ready to Capture",
    selectMode: "Select Mode",
    linkMode: "Download via Link",
    systemMode: "System Audio Mode",
    systemInfoTitle: "System Audio Mode Guide",
    systemInfo1: "1. Click [Start Capture] and select the browser tab or entire screen you wish to record.",
    systemInfo2: "2. Make sure to check 'Share audio' or 'Share tab audio' at the bottom of the prompt to capture lossless digital audio.",
    linkPlaceholder: "Paste YouTube, Instagram, or media link (Ctrl + V)",
    linkDesc: "Extracts highest quality 320kbps MP3 or original video directly to storage.",
    startCapture: "Start Capture",
    stopCapture: "Stop Capture",
    downloading: "Downloading...",
    downloadBtn: "Start Download",
    saveFolder: "Auto-save Location:",
    recordedTracks: "Downloaded & Captured Tracks",
    noTracks: "No captured or downloaded tracks yet.",
    clearAll: "Clear All",
    aboutTitle: "About App",
    aboutDesc: "Dotori 4K Downloader is a smart media utility for high-quality audio & video extraction and direct capture.",
    aboutDev: "Developer: leeshdang@gmail.com",
    termsAgree: "I have read and agree to the Terms of Service & Copyright Notice.",
    agreeAndStart: "Agree & Get Started",
    errBrowserNoCapture: "This browser does not support tab/system audio capture. (Chrome/Safari/Edge recommended)",
    errNoAudioSelected: "Audio stream was not selected. Please ensure 'Share audio' is checked.",
    errPermissionDenied: "Permission was denied or cancelled.",
    errDownloadFailed: "Failed to download media.",
    capturedTrack: "Captured Track"
  },
  ja: {
    appName: "Dotori 4k Downloader",
    subtitle: "リアルタイムシステム音声＆メディア直接キャプチャエンジン",
    selectLang: "言語選択",
    termsTitle: "利用規約および著作権に関する通知",
    termsNotice: "自身が著作権を保有しているか、ダウンロードが許可されたコンテンツにのみ使用してください。\n\n無断でのダウンロードは著作権法およびサービス規約に違反する可能性があり、すべての責任は利用者に帰属します。",
    openNewWindow: "新しいウィンドウで開く",
    statusRecording: "音声をキャプチャ中...",
    statusReady: "待機中",
    selectMode: "キャプチャ方式を選択",
    linkMode: "リンクから保存",
    systemMode: "システム音声モード",
    systemInfoTitle: "システム音声モードのご案内",
    systemInfo1: "1. [キャプチャ開始] を押し、録音したい音楽タブまたは画面全体を選択してください。",
    systemInfo2: "2. ポップアップ下部の「音声を共有」にチェックを入れることで、ロスレス高音質で直接キャプチャされます。",
    linkPlaceholder: "YouTube、Instagramなどの動画・音声URLを貼り付け (Ctrl + V)",
    linkDesc: "最高音質320kbps MP3または元動画を高速に抽出して保存します。",
    startCapture: "キャプチャ開始",
    stopCapture: "キャプチャ停止",
    downloading: "高速ダウンロード中...",
    downloadBtn: "ダウンロード開始",
    saveFolder: "自動保存先:",
    recordedTracks: "ダウンロード＆キャプチャ履歴",
    noTracks: "まだ保存されたトラックがありません。",
    clearAll: "すべて削除",
    aboutTitle: "アプリ情報",
    aboutDesc: "Dotori 4K Downloaderは高音質オーディオや動画を簡単にキャプチャ・抽出するスマートツールです。",
    aboutDev: "開発者: leeshdang@gmail.com",
    termsAgree: "利用規約および著作権に関する通知を確認し、同意します。",
    agreeAndStart: "同意して開始する",
    errBrowserNoCapture: "このブラウザはシステム音声キャプチャに対応していません。(Chrome/Safari/Edge推奨)",
    errNoAudioSelected: "音声ストリームが選択されていません。「音声を共有」を必ずチェックしてください。",
    errPermissionDenied: "権限が拒否されたか、キャンセルされました。",
    errDownloadFailed: "ダウンロードに失敗しました。",
    capturedTrack: "キャプチャトラック"
  },
  zh: {
    appName: "Dotori 4k Downloader",
    subtitle: "实时系统音频与媒体直接捕获引擎",
    selectLang: "选择语言",
    termsTitle: "使用条款与版权声明",
    termsNotice: "仅对您拥有版权或已获得明确下载许可的内容使用。\n\n未经许可下载可能违反版权法及服务条款，所有责任由使用者自行承担。",
    openNewWindow: "在新窗口中打开",
    statusRecording: "正在捕获音频...",
    statusReady: "准备就绪",
    selectMode: "选择捕获方式",
    linkMode: "通过链接下载",
    systemMode: "系统音频模式",
    systemInfoTitle: "系统音频模式使用指南",
    systemInfo1: "1. 点击【开始捕获】，在弹出窗口中选择要录制的标签页或整个屏幕。",
    systemInfo2: "2. 请务必勾选弹窗底部的“共享音频”，以实现无损数字音频直接捕获。",
    linkPlaceholder: "粘贴 YouTube、Instagram 等音视频链接 (Ctrl + V)",
    linkDesc: "高速提取最高品质 320kbps MP3 或原始视频并保存。",
    startCapture: "开始捕获",
    stopCapture: "停止捕获",
    downloading: "高速下载中...",
    downloadBtn: "开始下载",
    saveFolder: "自动保存路径:",
    recordedTracks: "下载与捕获记录",
    noTracks: "暂无已下载或捕获的音频记录。",
    clearAll: "全部清除",
    aboutTitle: "应用信息",
    aboutDesc: "Dotori 4K Downloader 是一款便捷高效提取高品质音视频的智能媒体工具。",
    aboutDev: "开发者: leeshdang@gmail.com",
    termsAgree: "我已阅读并同意上述使用条款及版权声明。",
    agreeAndStart: "同意并开始使用",
    errBrowserNoCapture: "当前浏览器不支持系统音频捕获。(推荐使用 Chrome/Safari/Edge)",
    errNoAudioSelected: "未选择音频流，请务必勾选弹窗底部的“共享音频”。",
    errPermissionDenied: "权限被拒绝或已取消。",
    errDownloadFailed: "下载失败。",
    capturedTrack: "捕获音轨"
  }
};

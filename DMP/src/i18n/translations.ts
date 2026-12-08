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
  appSub: string;
  appTag: string;
  version: string;
  phoneFrame: string;
  wideFrame: string;
  termsTitle: string;
  termsAgree: string;
  termsDisagree: string;
  termsContent: string;
  aboutTitle: string;
  aboutDescription: string;
  developer: string;
  menuPortal: string;
  menuCeleb: string;
  menuTerms: string;
  menuBugReport: string;
  menuAbout: string;
  menuClose: string;
  menuCloseConfirm: string;
  tabNowPlaying: string;
  tabEqualizer: string;
  tabPlaylist: string;
  tabLyrics: string;
  tabFx: string;
  tabVisualizer: string;
  tabSettings: string;
  openFiles: string;
  openFolder: string;
  emptyPlaylist: string;
  emptyPlaylistDesc: string;
  dragDropHint: string;
  nowPlaying: string;
  noTrackPlaying: string;
  unknownArtist: string;
  unknownAlbum: string;
  play: string;
  pause: string;
  prevTrack: string;
  nextTrack: string;
  repeatOff: string;
  repeatAll: string;
  repeatOne: string;
  shuffleOn: string;
  shuffleOff: string;
  volume: string;
  mute: string;
  speed: string;
  sleepTimer: string;
  sleepTimerOff: string;
  sleepTimerMinutes: string;
  abRepeat: string;
  abRepeatSetA: string;
  abRepeatSetB: string;
  abRepeatClear: string;
  eqTitle: string;
  eqEnable: string;
  eqReset: string;
  eqPreset: string;
  eqPresets: {
    normal: string;
    bassBoost: string;
    rock: string;
    pop: string;
    jazz: string;
    classic: string;
    vocalBoost: string;
    electronic: string;
    acoustic: string;
    hipHop: string;
    custom: string;
  };
  eqBass: string;
  eqMid: string;
  eqTreble: string;
  eq10Band: string;
  visMode: string;
  visSpectrum: string;
  visWaveform: string;
  visCircular: string;
  playlistName: string;
  newPlaylist: string;
  savePlaylist: string;
  deletePlaylist: string;
  searchPlaceholder: string;
  totalTracks: string;
  duration: string;
  trayNotification: string;
  lyricsNotFound: string;
  lyricsSync: string;
  lyricsPlain: string;
  backgroundPlayingNotice: string;
  // Advanced 1~6 FX
  fxTitle: string;
  fxSubtitle: string;
  fxVocalRemover: string;
  fxVocalRemoverDesc: string;
  fxCrossfade: string;
  fxCrossfadeDesc: string;
  fxCrossfadeSec: string;
  fxPitch: string;
  fxPitchDesc: string;
  fxPitchSemitones: string;
  fxNormalizer: string;
  fxNormalizerDesc: string;
  fxVirtualizer: string;
  fxVirtualizerDesc: string;
  fxVirtualizerDepth: string;
  tagEditorTitle: string;
  tagEditorDesc: string;
  editTrack: string;
  saveChanges: string;
  cancel: string;
  openFilesShort: string;
  addMusicFiles: string;
  openFolderShort: string;
  visualizer: string;
  visBar: string;
  visWave: string;
  visCircle: string;
  timer: string;
  timerMinutesLater: (min: number) => string;
  tabNowPlayingShort: string;
  tabEqShort: string;
  tabFxShort: string;
  tabPlaylistShort: string;
  tabLyricsShort: string;
  quickEqTuning: string;
  eq10BandPrecision: string;
  eqStatusActive: string;
  eqStatusBypass: string;
  waitingPlayback: string;
  viewAll: string;
  resetKeyPitch: string;
}

export const translations: Record<Language, Translations> = {
  ko: {
    appName: 'Dotori MP3 Player',
    appSub: '고음질 실시간 EQ & 백그라운드 오디오 플레이어',
    appTag: 'DMP',
    version: '버전',
    phoneFrame: '스마트폰 뷰',
    wideFrame: '와이드 뷰',
    termsTitle: '이용 약관 및 저작권 고지',
    termsAgree: '동의하고 계속하기',
    termsDisagree: '종료',
    termsContent: `[이용 약관 및 저작권 고지]

Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 저장하지 않습니다.
파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 악성코드 및 앱 본연의 기능과 무관한 코드가 전혀 포함되어 있지 않으며, 광고/스폰서 유도, 타 프로그램 설치 유도, 라이선스 침해 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.

앱 사용 과정에서 필수로 요구되는 네트워크 및 저장소 접근은 앱의 정상적인 기능 수행을 위한 최소한의 권한만을 사용합니다.

앱 제작자는 저작권이 있는 콘텐츠의 무단 도용, 복제, 배포, 공유를 엄격히 금지하며, 그러한 행위에 대해 어떠한 책임도 지지 않습니다.

사용자는 본 앱을 이용함에 있어 관련 법령 및 콘텐츠 제공자의 서비스 약관을 준수해야 합니다.
앱의 오용으로 인해 발생하는 법적 문제, 손해, 분쟁 등에 대한 책임은 사용자 본인에게 있습니다.`,
    aboutTitle: 'Dotori MP3 Player 정보',
    aboutDescription: '도토리 MP3 플레이어는 실시간 10밴드 이퀄라이저(EQ), 사용자 맞춤형 음색 제어, 매끄러운 백그라운드 재생 및 직관적인 플레이리스트 관리를 제공하는 고품격 도토리 패밀리 오디오 플레이어입니다.',
    developer: '개발자 : leeshdang@gmail.com',
    menuPortal: 'dotoritools.com 공식 포털',
    menuCeleb: 'celebmypet.com 바로가기',
    menuTerms: '이용 약관 및 저작권 고지',
    menuBugReport: '버그 리포팅 (Dotori Flow)',
    menuAbout: 'About (앱 정보)',
    menuClose: '프로그램 닫기',
    menuCloseConfirm: '프로그램을 종료하시겠습니까? (트레이로 최소화하려면 창 최소화 버튼을 누르세요)',
    tabNowPlaying: '지금 재생 중',
    tabEqualizer: '이퀄라이저 (EQ)',
    tabPlaylist: '재생목록',
    tabLyrics: '가사 보기',
    tabFx: '사운드 효과 (FX)',
    tabVisualizer: '비주얼라이저',
    tabSettings: '설정',
    openFiles: '오디오 파일 추가',
    openFolder: '폴더 추가',
    emptyPlaylist: '재생목록이 비어 있습니다.',
    emptyPlaylistDesc: 'MP3/오디오 파일을 드래그하여 놓거나 상단 버튼으로 추가해보세요.',
    dragDropHint: '여기에 MP3 오디오 파일을 끌어다 놓으세요',
    nowPlaying: '재생 중',
    noTrackPlaying: '선택된 곡이 없습니다',
    unknownArtist: '알 수 없는 아티스트',
    unknownAlbum: '알 수 없는 앨범',
    play: '재생',
    pause: '일시정지',
    prevTrack: '이전 곡',
    nextTrack: '다음 곡',
    repeatOff: '반복 끔',
    repeatAll: '전체 반복',
    repeatOne: '한 곡 반복',
    shuffleOn: '셔플 켬',
    shuffleOff: '셔플 끔',
    volume: '볼륨',
    mute: '음소거',
    speed: '재생 속도',
    sleepTimer: '수면 타이머',
    sleepTimerOff: '타이머 해제',
    sleepTimerMinutes: '분 후 종료',
    abRepeat: 'A-B 구간 반복',
    abRepeatSetA: 'A 시작점',
    abRepeatSetB: 'B 종료점',
    abRepeatClear: '구간 해제',
    eqTitle: '실시간 하이파이 이퀄라이저',
    eqEnable: 'EQ 활성화',
    eqReset: '초기화',
    eqPreset: '사운드 프리셋',
    eqPresets: {
      normal: 'Normal (일반)',
      bassBoost: 'Bass Boost (저음 강조)',
      rock: 'Rock (락)',
      pop: 'Pop (팝)',
      jazz: 'Jazz (재즈)',
      classic: 'Classic (클래식)',
      vocalBoost: 'Vocal Boost (보컬 강조)',
      electronic: 'Electronic (일렉트로닉)',
      acoustic: 'Acoustic (어쿠스틱)',
      hipHop: 'Hip Hop (힙합)',
      custom: 'Custom (사용자 정의)',
    },
    eqBass: '저음 (Bass)',
    eqMid: '중음 (Mid)',
    eqTreble: '고음 (Treble)',
    eq10Band: '10-Band 그래픽 이퀄라이저',
    visMode: '비주얼라이저 모드',
    visSpectrum: '스펙트럼 바',
    visWaveform: '네온 파형',
    visCircular: '원형 펄스',
    playlistName: '재생목록 이름',
    newPlaylist: '새 재생목록',
    savePlaylist: '재생목록 저장',
    deletePlaylist: '재생목록 삭제',
    searchPlaceholder: '곡명 또는 아티스트 검색...',
    totalTracks: '총 트랙',
    duration: '재생 시간',
    trayNotification: '최소화 시 시스템 트레이로 숨겨지며 백그라운드로 계속 재생됩니다.',
    lyricsNotFound: '등록된 가사가 없습니다.',
    lyricsSync: '싱크 가사',
    lyricsPlain: '전체 가사',
    backgroundPlayingNotice: '화면이 꺼지거나 트레이로 가도 끊김 없이 백그라운드 재생됩니다.',
    // FX
    fxTitle: '스마트 오디오 효과 & 고급 기능',
    fxSubtitle: '원하는 효과를 개별적으로 켜고 끄며(Enable/Disable) 맞춤 청취 환경을 구성하세요.',
    fxVocalRemover: '1. 보컬 리무버 (노래방 MR 모드)',
    fxVocalRemoverDesc: '중앙에 패닝된 보컬 음역대를 감쇄하여 배경 음악(반주)을 강조합니다.',
    fxCrossfade: '2. 크로스페이드 (Crossfade)',
    fxCrossfadeDesc: '곡이 넘어갈 때 서서히 볼륨을 전환하여 끊김 없는 자연스러운 믹싱을 제공합니다.',
    fxCrossfadeSec: '초 전환 시간',
    fxPitch: '3. 피치(음정) 시프터 (Key 조절)',
    fxPitchDesc: '재생 속도는 일정하게 유지하면서 음정을 반음 단위로 올리거나 내립니다.',
    fxPitchSemitones: '반음 조절',
    fxNormalizer: '4. 음량 자동 평준화 (ReplayGain / Normalizer)',
    fxNormalizerDesc: '음원별 볼륨 편차를 자동으로 압축·평준화하여 청력을 보호하고 일정한 음량을 유지합니다.',
    fxVirtualizer: '5. 3D 입체 서라운드 / 가상 공간 음향',
    fxVirtualizerDesc: '넓은 콘서트홀이나 무대에서 음악을 듣는 듯한 입체 공간감을 연출합니다.',
    fxVirtualizerDepth: '공간감 깊이',
    tagEditorTitle: '6. ID3 태그 및 가사 편집기',
    tagEditorDesc: '곡의 제목, 아티스트, 앨범명 및 가사를 직접 수정하고 재생목록에 저장합니다.',
    editTrack: '태그/가사 편집',
    saveChanges: '변경사항 저장',
    cancel: '취소',
    openFilesShort: '파일 열기',
    addMusicFiles: '곡 추가 / 파일 열기',
    openFolderShort: '폴더',
    visualizer: '비주얼라이저',
    visBar: '바',
    visWave: '파형',
    visCircle: '원형',
    timer: '타이머',
    timerMinutesLater: (min: number) => `${min}분 후 정지`,
    tabNowPlayingShort: '재생',
    tabEqShort: 'EQ',
    tabFxShort: '효과',
    tabPlaylistShort: '목록',
    tabLyricsShort: '가사',
    quickEqTuning: '간편 3-Band 음색 튜닝 (Bass / Mid / Treble)',
    eq10BandPrecision: '각 주파수 대역별 정밀 제어 (-12dB ~ +12dB)',
    eqStatusActive: '실시간 하드웨어 가속 필터 작동 중',
    eqStatusBypass: 'EQ 비활성화됨 (Bypass)',
    waitingPlayback: '재생 대기 중',
    viewAll: '전체 보기 >',
    resetKeyPitch: '원음 (0 Key) 초기화',
  },
  en: {
    appName: 'Dotori MP3 Player',
    appSub: 'Hi-Fi Real-time EQ & Background Audio Player',
    appTag: 'DMP',
    version: 'Version',
    phoneFrame: 'Mobile View',
    wideFrame: 'Wide View',
    termsTitle: 'Terms of Use & Copyright Notice',
    termsAgree: 'Agree & Continue',
    termsDisagree: 'Exit',
    termsContent: `[Terms of Use and Copyright Notice]

All Dotori Tools applications do not collect or store any personal information.
There are no external data leaks, usage statistics tracking, backdoors, malware, or irrelevant code. We eliminate all ads, sponsorships, unwanted program installations, and license violations.

Network and storage access required during use is restricted to the minimum essential permissions needed for normal app operations.

The creator strictly prohibits unauthorized copying, distribution, or sharing of copyrighted content and assumes no liability for such actions.

Users must comply with applicable laws and content providers' terms of service. Users bear full responsibility for any legal issues or damages arising from misuse.`,
    aboutTitle: 'About Dotori MP3 Player',
    aboutDescription: 'Dotori MP3 Player delivers real-time 10-band equalization, customizable acoustics, seamless background playback, and an intuitive playlist management experience.',
    developer: 'Developer : leeshdang@gmail.com',
    menuPortal: 'dotoritools.com Official Portal',
    menuCeleb: 'celebmypet.com Portal',
    menuTerms: 'Terms of Use & Copyright Notice',
    menuBugReport: 'Bug Report (Dotori Flow)',
    menuAbout: 'About (App Info)',
    menuClose: 'Quit Application',
    menuCloseConfirm: 'Are you sure you want to quit? (Minimize window to keep playing in the tray)',
    tabNowPlaying: 'Now Playing',
    tabEqualizer: 'Equalizer (EQ)',
    tabPlaylist: 'Playlist',
    tabLyrics: 'Lyrics',
    tabFx: 'Audio FX & Tools',
    tabVisualizer: 'Visualizer',
    tabSettings: 'Settings',
    openFiles: 'Add Audio Files',
    openFolder: 'Add Folder',
    emptyPlaylist: 'Playlist is empty.',
    emptyPlaylistDesc: 'Drag & drop MP3 files or use the buttons above to get started.',
    dragDropHint: 'Drop MP3 audio files here',
    nowPlaying: 'Now Playing',
    noTrackPlaying: 'No track selected',
    unknownArtist: 'Unknown Artist',
    unknownAlbum: 'Unknown Album',
    play: 'Play',
    pause: 'Pause',
    prevTrack: 'Previous Track',
    nextTrack: 'Next Track',
    repeatOff: 'Repeat Off',
    repeatAll: 'Repeat All',
    repeatOne: 'Repeat One',
    shuffleOn: 'Shuffle On',
    shuffleOff: 'Shuffle Off',
    volume: 'Volume',
    mute: 'Mute',
    speed: 'Playback Speed',
    sleepTimer: 'Sleep Timer',
    sleepTimerOff: 'Timer Off',
    sleepTimerMinutes: 'min remaining',
    abRepeat: 'A-B Loop',
    abRepeatSetA: 'Set A',
    abRepeatSetB: 'Set B',
    abRepeatClear: 'Clear A-B',
    eqTitle: 'Real-time Hi-Fi Equalizer',
    eqEnable: 'Enable EQ',
    eqReset: 'Reset',
    eqPreset: 'Sound Presets',
    eqPresets: {
      normal: 'Normal',
      bassBoost: 'Bass Boost',
      rock: 'Rock',
      pop: 'Pop',
      jazz: 'Jazz',
      classic: 'Classic',
      vocalBoost: 'Vocal Boost',
      electronic: 'Electronic',
      acoustic: 'Acoustic',
      hipHop: 'Hip Hop',
      custom: 'Custom',
    },
    eqBass: 'Bass',
    eqMid: 'Mid',
    eqTreble: 'Treble',
    eq10Band: '10-Band Graphic Equalizer',
    visMode: 'Visualizer Style',
    visSpectrum: 'Spectrum Bars',
    visWaveform: 'Neon Waveform',
    visCircular: 'Pulse Circle',
    playlistName: 'Playlist Name',
    newPlaylist: 'New Playlist',
    savePlaylist: 'Save Playlist',
    deletePlaylist: 'Delete Playlist',
    searchPlaceholder: 'Search title or artist...',
    totalTracks: 'Total Tracks',
    duration: 'Duration',
    trayNotification: 'Minimizing hides to system tray while background playback continues.',
    lyricsNotFound: 'No lyrics available.',
    lyricsSync: 'Synced Lyrics',
    lyricsPlain: 'Plain Lyrics',
    backgroundPlayingNotice: 'Plays continuously in background even when screen turns off or minimized.',
    // FX
    fxTitle: 'Smart Audio FX & Advanced Features',
    fxSubtitle: 'Enable or disable each audio effect individually for a tailored listening experience.',
    fxVocalRemover: '1. Vocal Remover (Karaoke MR Mode)',
    fxVocalRemoverDesc: 'Attenuates center-panned vocals to emphasize backing tracks.',
    fxCrossfade: '2. Crossfade',
    fxCrossfadeDesc: 'Smoothly fades out the ending track while fading in the next one.',
    fxCrossfadeSec: 's transition',
    fxPitch: '3. Pitch Shifter (Key Control)',
    fxPitchDesc: 'Transposes the musical key up or down in semitones without altering speed.',
    fxPitchSemitones: 'Semitones',
    fxNormalizer: '4. Volume Normalizer (ReplayGain)',
    fxNormalizerDesc: 'Prevents sudden volume spikes across different tracks for safe, balanced listening.',
    fxVirtualizer: '5. 3D Spatial Virtualizer',
    fxVirtualizerDesc: 'Expands stereo width for an immersive concert hall or live stage experience.',
    fxVirtualizerDepth: 'Spatial Depth',
    tagEditorTitle: '6. ID3 Tag & Lyrics Editor',
    tagEditorDesc: 'Edit track metadata and lyrics directly within the player.',
    editTrack: 'Edit Tags/Lyrics',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    openFilesShort: 'Open Files',
    addMusicFiles: 'Add Music / Open Files',
    openFolderShort: 'Folder',
    visualizer: 'Visualizer',
    visBar: 'Bar',
    visWave: 'Wave',
    visCircle: 'Circle',
    timer: 'Timer',
    timerMinutesLater: (min: number) => `Stop in ${min}m`,
    tabNowPlayingShort: 'Play',
    tabEqShort: 'EQ',
    tabFxShort: 'FX',
    tabPlaylistShort: 'List',
    tabLyricsShort: 'Lyrics',
    quickEqTuning: 'Quick 3-Band Tone Tuning (Bass / Mid / Treble)',
    eq10BandPrecision: 'Precision Band Control (-12dB ~ +12dB)',
    eqStatusActive: 'Hardware-accelerated EQ filter active',
    eqStatusBypass: 'EQ Disabled (Bypass)',
    waitingPlayback: 'Waiting to play',
    viewAll: 'View All >',
    resetKeyPitch: 'Reset to Original (0 Key)',
  },
  ja: {
    appName: 'Dotori MP3 Player',
    appSub: '高音質リアルタイムEQ＆バックグラウンド音楽プレーヤー',
    appTag: 'DMP',
    version: 'バージョン',
    phoneFrame: 'スマホ表示',
    wideFrame: 'ワイド表示',
    termsTitle: '利用規約および著作権に関する告知',
    termsAgree: '同意して続ける',
    termsDisagree: '終了',
    termsContent: `【利用規約および著作権告知】

Dotori Toolsのすべてのアプリは、いかなる個人情報も収集・保存しません。
外部へのデータ流出、利用状況の追跡、バックドア、マルウェア、無関係なコードは一切含まれておらず、広告、スポンサー誘導、不正インストールを徹底的に排除しています。

通常利用時に求められるネットワークおよびストレージへのアクセスは、正常な動作に必要な最小限の権限のみを使用します。

著作権で保護されたコンテンツの無断転載・複製・再配布を固く禁じます。本アプリの誤用によって生じたトラブルや損害については、利用者がすべての責任を負うものとします。`,
    aboutTitle: 'Dotori MP3 Player について',
    aboutDescription: 'リアルタイム10バンドイコライザー(EQ)、好みに応じた音質調整、スムーズなバックグラウンド再生とプレイリスト管理を提供する高機能オーディオプレーヤーです。',
    developer: '開発者 : leeshdang@gmail.com',
    menuPortal: 'dotoritools.com 公式ポータル',
    menuCeleb: 'celebmypet.com サイト',
    menuTerms: '利用規約および著作権に関する告知',
    menuBugReport: 'バグ報告 (Dotori Flow)',
    menuAbout: 'About (アプリ情報)',
    menuClose: 'プログラムを終了',
    menuCloseConfirm: '終了しますか？ (トレイで再生を維持するには最小化ボタンを押してください)',
    tabNowPlaying: '再生中',
    tabEqualizer: 'イコライザー (EQ)',
    tabPlaylist: 'プレイリスト',
    tabLyrics: '歌詞',
    tabFx: 'サウンド効果 (FX)',
    tabVisualizer: 'ビジュアライザ',
    tabSettings: '設定',
    openFiles: '音声ファイルを追加',
    openFolder: 'フォルダを追加',
    emptyPlaylist: 'プレイリストが空です。',
    emptyPlaylistDesc: 'MP3ファイルをドラッグ＆ドロップするか、上部ボタンから追加してください。',
    dragDropHint: 'ここにMP3ファイルをドロップ',
    nowPlaying: '再生中',
    noTrackPlaying: '選択された曲はありません',
    unknownArtist: '不明なアーティスト',
    unknownAlbum: '不明なアルバム',
    play: '再生',
    pause: '一時停止',
    prevTrack: '前の曲',
    nextTrack: '次の曲',
    repeatOff: 'リピートオフ',
    repeatAll: '全曲リピート',
    repeatOne: '1曲リピート',
    shuffleOn: 'シャッフルオン',
    shuffleOff: 'シャッフルオフ',
    volume: '音量',
    mute: 'ミュート',
    speed: '再生速度',
    sleepTimer: 'おやすみタイマー',
    sleepTimerOff: 'タイマー解除',
    sleepTimerMinutes: '分後に停止',
    abRepeat: 'A-B リピート',
    abRepeatSetA: 'A 地点設定',
    abRepeatSetB: 'B 地点設定',
    abRepeatClear: 'A-B 解除',
    eqTitle: 'リアルタイム Hi-Fi イコライザー',
    eqEnable: 'EQ を有効化',
    eqReset: 'リセット',
    eqPreset: 'サウンドプリセット',
    eqPresets: {
      normal: 'ノーマル',
      bassBoost: '低音強調 (Bass Boost)',
      rock: 'ロック',
      pop: 'ポップ',
      jazz: 'ジャズ',
      classic: 'クラシック',
      vocalBoost: 'ボーカル強調',
      electronic: 'エレクトロニック',
      acoustic: 'アコースティック',
      hipHop: 'ヒップホップ',
      custom: 'カスタム',
    },
    eqBass: '低音 (Bass)',
    eqMid: '中音 (Mid)',
    eqTreble: '高音 (Treble)',
    eq10Band: '10バンド グラフィックEQ',
    visMode: 'ビジュアライザ表示',
    visSpectrum: 'スペクトラムバー',
    visWaveform: 'ネオン波形',
    visCircular: 'パルスサークル',
    playlistName: 'プレイリスト名',
    newPlaylist: '新規プレイリスト',
    savePlaylist: 'リスト保存',
    deletePlaylist: 'リスト削除',
    searchPlaceholder: '曲名またはアーティストで検索...',
    totalTracks: '総トラック数',
    duration: '再生時間',
    trayNotification: '最小化するとシステムトレイに格納され、バックグラウンド再生を継続します。',
    lyricsNotFound: '歌詞が見つかりません。',
    lyricsSync: 'シンク歌詞',
    lyricsPlain: '通常歌詞',
    backgroundPlayingNotice: '画面消灯やトレイ格納時でもバックグラウンドで快適に音楽を再生します。',
    // FX
    fxTitle: 'スマート音響エフェクト＆詳細設定',
    fxSubtitle: '各機能を個別にON/OFFし、自分だけのリスニング環境をカスタマイズできます。',
    fxVocalRemover: '1. ボーカルキャンセラー (カラオケMRモード)',
    fxVocalRemoverDesc: '中央に定位するボーカル成分を低減し、伴奏を強調します。',
    fxCrossfade: '2. クロスフェード (Crossfade)',
    fxCrossfadeDesc: '曲間の切り替わり時にフェードアウト・インを滑らかに行います。',
    fxCrossfadeSec: '秒間の切り替え',
    fxPitch: '3. ピッチシフター (キー調整)',
    fxPitchDesc: '速度を維持したままキー（音程）を半音単位で変更します。',
    fxPitchSemitones: '半音単位',
    fxNormalizer: '4. 音量ノーマライザー (自動平準化)',
    fxNormalizerDesc: '曲ごとの音量差を自動で均一化し、耳に優しい音量に調整します。',
    fxVirtualizer: '5. 3Dサラウンド / 空間音響',
    fxVirtualizerDesc: '広々としたコンサートホールのような臨場感あるサラウンド効果を提供します。',
    fxVirtualizerDepth: '空間感の強さ',
    tagEditorTitle: '6. ID3タグ＆歌詞エディタ',
    tagEditorDesc: '楽曲タイトル、アーティスト、アルバム名、歌詞を直接編集して保存します。',
    editTrack: 'タグ・歌詞を編集',
    saveChanges: '変更を保存',
    cancel: 'キャンセル',
    openFilesShort: 'ファイルを開く',
    addMusicFiles: '曲を追加 / ファイルを開く',
    openFolderShort: 'フォルダ',
    visualizer: 'ビジュアライザ',
    visBar: 'バー',
    visWave: '波形',
    visCircle: '円形',
    timer: 'タイマー',
    timerMinutesLater: (min: number) => `${min}分後に停止`,
    tabNowPlayingShort: '再生',
    tabEqShort: 'EQ',
    tabFxShort: '効果',
    tabPlaylistShort: '曲一覧',
    tabLyricsShort: '歌詞',
    quickEqTuning: '簡単3バンド音質調整 (Bass / Mid / Treble)',
    eq10BandPrecision: '各周波数帯域の精密調整 (-12dB ~ +12dB)',
    eqStatusActive: 'ハードウェアアクセラレーションEQ作動中',
    eqStatusBypass: 'EQ無効 (Bypass)',
    waitingPlayback: '再生待機中',
    viewAll: 'すべて見る >',
    resetKeyPitch: '原音 (0 Key) にリセット',
  },
  zh: {
    appName: 'Dotori MP3 Player',
    appSub: '高清实时EQ与后台音频播放器',
    appTag: 'DMP',
    version: '版本',
    phoneFrame: '手机视图',
    wideFrame: '宽屏视图',
    termsTitle: '使用条款与版权声明',
    termsAgree: '同意并继续',
    termsDisagree: '退出',
    termsContent: `【使用条款与版权声明】

Dotori Tools 的所有应用均不收集或存储任何用户个人信息。
绝无文件外泄、使用统计追踪、后门、恶意代码及任何无关功能，彻底杜绝广告、赞助推销、捆绑安装及侵犯许可等损害用户利益的行为。

使用过程中所必须的网络与存储访问，仅限于保障程序正常运行的最低权限。

制作者严禁对受版权保护的内容进行未经授权的抄袭、复制、分发或分享，对此类行为不承担任何责任。

用户使用本应用必须遵守相关法律法规及内容提供商的服务条款。因误用造成的任何法律纠纷及损失均由用户自行承担。`,
    aboutTitle: '关于 Dotori MP3 Player',
    aboutDescription: 'Dotori MP3 播放器具备实时10段均衡器(EQ)、音效微调、后台连续播放及便捷的播放列表管理功能，为您提供绝佳的高品质音乐体验。',
    developer: '开发者 : leeshdang@gmail.com',
    menuPortal: 'dotoritools.com 官方网站',
    menuCeleb: 'celebmypet.com 官网',
    menuTerms: '使用条款与版权声明',
    menuBugReport: '提交问题 (Dotori Flow)',
    menuAbout: 'About (应用信息)',
    menuClose: '退出程序',
    menuCloseConfirm: '确定要退出程序吗？（最小化窗口可在托盘中继续播放）',
    tabNowPlaying: '正在播放',
    tabEqualizer: '均衡器 (EQ)',
    tabPlaylist: '播放列表',
    tabLyrics: '歌词',
    tabFx: '音频特效 (FX)',
    tabVisualizer: '可视化',
    tabSettings: '设置',
    openFiles: '添加音频文件',
    openFolder: '添加文件夹',
    emptyPlaylist: '播放列表为空。',
    emptyPlaylistDesc: '将 MP3 文件拖放至此，或点击上方按钮进行添加。',
    dragDropHint: '拖放 MP3 文件至此处',
    nowPlaying: '正在播放',
    noTrackPlaying: '未选择曲目',
    unknownArtist: '未知艺术家',
    unknownAlbum: '未知专辑',
    play: '播放',
    pause: '暂停',
    prevTrack: '上一曲',
    nextTrack: '下一曲',
    repeatOff: '顺序播放',
    repeatAll: '列表循环',
    repeatOne: '单曲循环',
    shuffleOn: '随机播放',
    shuffleOff: '关闭随机',
    volume: '音量',
    mute: '静音',
    speed: '倍速播放',
    sleepTimer: '定时睡眠',
    sleepTimerOff: '关闭定时',
    sleepTimerMinutes: '分钟后停止',
    abRepeat: 'A-B 区间循环',
    abRepeatSetA: '设定 A 点',
    abRepeatSetB: '设定 B 点',
    abRepeatClear: '取消 A-B',
    eqTitle: '实时高保真均衡器',
    eqEnable: '启用 EQ',
    eqReset: '重置',
    eqPreset: '音效预设',
    eqPresets: {
      normal: '标准 (Normal)',
      bassBoost: '低音增强 (Bass Boost)',
      rock: '摇滚 (Rock)',
      pop: '流行 (Pop)',
      jazz: '爵士 (Jazz)',
      classic: '古典 (Classic)',
      vocalBoost: '人声增强 (Vocal Boost)',
      electronic: '电子乐 (Electronic)',
      acoustic: '原声 (Acoustic)',
      hipHop: '嘻哈 (Hip Hop)',
      custom: '自定义 (Custom)',
    },
    eqBass: '低音 (Bass)',
    eqMid: '中音 (Mid)',
    eqTreble: '高音 (Treble)',
    eq10Band: '10段图形均衡器',
    visMode: '频谱样式',
    visSpectrum: '柱状频谱',
    visWaveform: '霓虹波形',
    visCircular: '脉冲圆环',
    playlistName: '播放列表名称',
    newPlaylist: '新建列表',
    savePlaylist: '保存列表',
    deletePlaylist: '删除列表',
    searchPlaceholder: '搜索歌曲名或歌手...',
    totalTracks: '总曲目',
    duration: '时长',
    trayNotification: '最小化时将隐入系统托盘并在后台继续播放。',
    lyricsNotFound: '暂无歌词。',
    lyricsSync: '同步歌词',
    lyricsPlain: '纯文本歌词',
    backgroundPlayingNotice: '即使熄屏或隐入托盘，仍可在后台不间断流畅播放。',
    // FX
    fxTitle: '智能音频特效与高级控制',
    fxSubtitle: '独立开启或关闭各项特效，打造量身定制的高保真听觉体验。',
    fxVocalRemover: '1. 人声消除 (卡拉OK伴奏模式)',
    fxVocalRemoverDesc: '衰减立体声居中人声频段，凸显纯净伴奏音乐。',
    fxCrossfade: '2. 淡入淡出 (Crossfade)',
    fxCrossfadeDesc: '切歌时自动淡出当前歌曲并淡入下一首，实现无缝平滑过渡。',
    fxCrossfadeSec: '秒平滑过渡',
    fxPitch: '3. 变调器 (Key 升降调)',
    fxPitchDesc: '在保持播放速度不变的情况下，以半音为单位升调或降调。',
    fxPitchSemitones: '半音升降',
    fxNormalizer: '4. 响度均衡 (ReplayGain / Normalizer)',
    fxNormalizerDesc: '自动平衡不同曲目的音量差异，保护听力免受音量突变干扰。',
    fxVirtualizer: '5. 3D 环绕立体声 / 虚拟空间音效',
    fxVirtualizerDesc: '带来如同置身音乐厅或演唱会现场般的沉浸式环绕体验。',
    fxVirtualizerDepth: '空间混响深度',
    tagEditorTitle: '6. ID3 标签与歌词编辑器',
    tagEditorDesc: '在播放器内直接编辑歌曲标题、艺术家、专辑及歌词内容。',
    editTrack: '编辑标签/歌词',
    saveChanges: '保存更改',
    cancel: '取消',
    openFilesShort: '打开文件',
    addMusicFiles: '添加曲目 / 打开文件',
    openFolderShort: '文件夹',
    visualizer: '可视化',
    visBar: '柱状',
    visWave: '波形',
    visCircle: '圆形',
    timer: '定时器',
    timerMinutesLater: (min: number) => `${min}分钟后停止`,
    tabNowPlayingShort: '播放',
    tabEqShort: 'EQ',
    tabFxShort: '音效',
    tabPlaylistShort: '列表',
    tabLyricsShort: '歌词',
    quickEqTuning: '简易 3-Band 音调调节 (Bass / Mid / Treble)',
    eq10BandPrecision: '各频段精细微调 (-12dB ~ +12dB)',
    eqStatusActive: '硬件加速 EQ 滤波器运行中',
    eqStatusBypass: 'EQ 已停用 (Bypass)',
    waitingPlayback: '等待播放',
    viewAll: '查看全部 >',
    resetKeyPitch: '恢复原调 (0 Key)',
  },
};

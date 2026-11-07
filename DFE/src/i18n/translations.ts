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
  appSubtitle: string;
  badge: string;
  engineReady: string;
  scanning: string;
  drives: string;
  quickAccess: string;
  bookmarks: string;
  favorites: string;
  recent: string;
  noItems: string;
  itemCount: string;
  selectedCount: string;
  size: string;
  modified: string;
  created: string;
  type: string;
  name: string;
  path: string;
  
  // Navigation
  back: string;
  forward: string;
  up: string;
  refresh: string;
  newFolder: string;
  newFile: string;
  searchPlaceholder: string;
  viewGrid: string;
  viewList: string;
  dualPane: string;
  singlePane: string;
  openExternal: string;
  openInExplorer: string;
  copyPath: string;
  delete: string;
  rename: string;
  
  // Tabs
  tabExplorer: string;
  tabDuplicates: string;
  tabBatchRename: string;
  tabDiskUsage: string;
  tabFavorites: string;

  // Preview
  previewTitle: string;
  noFileSelected: string;
  unsupportedPreview: string;
  zoomIn: string;
  zoomOut: string;
  rotate: string;
  dimensions: string;
  play: string;
  pause: string;
  page: string;
  lines: string;
  words: string;
  chars: string;
  copyCode: string;
  codeCopied: string;
  rendered: string;
  raw: string;
  calculateHash: string;
  shredFile: string;
  
  // Duplicate Finder
  dupTitle: string;
  dupDesc: string;
  scanTarget: string;
  browse: string;
  minSize: string;
  extFilter: string;
  startScan: string;
  stopScan: string;
  dupFound: string;
  wastedSpace: string;
  keepOldest: string;
  keepNewest: string;
  keepShortest: string;
  deselectAll: string;
  deleteSelected: string;
  confirmDeleteDup: string;
  deleteSuccess: string;
  noDuplicatesFound: string;

  // Batch Rename
  renameTitle: string;
  renameDesc: string;
  renameModeFindReplace: string;
  renameModeAddPrefixSuffix: string;
  renameModeNumbering: string;
  renameModeCase: string;
  renameModeDateTime: string;
  findText: string;
  replaceText: string;
  useRegex: string;
  prefix: string;
  suffix: string;
  startNumber: string;
  digits: string;
  caseLower: string;
  caseUpper: string;
  caseTitle: string;
  caseCamel: string;
  caseKebab: string;
  caseSnake: string;
  previewChanges: string;
  applyRename: string;
  undoRename: string;
  renameSuccess: string;
  conflictDetected: string;
  originalName: string;
  newName: string;
  
  // Storage Analyzer
  diskTitle: string;
  diskDesc: string;
  folderBreakdown: string;
  analyze: string;
  totalSize: string;
  files: string;
  folders: string;

  // Hamburger Menu (6 items)
  menuPortal: string;
  menuCelebMyPet: string;
  menuTerms: string;
  menuBugReport: string;
  menuAbout: string;
  menuExit: string;
  menuTitle: string;
  
  // Modals
  termsTitle: string;
  termsNoticeHeader: string;
  termsContent: string;
  agreeAndContinue: string;
  close: string;
  aboutTitle: string;
  developer: string;
  versionLabel: string;
  featuresSummary: string;
  viewTerms: string;
  toggleSmartphone: string;
  smartphoneMode: string;
  wideMode: string;
  cancel: string;
  confirm: string;
  success: string;
  error: string;
}

export const translations: Record<Language, Translations> = {
  ko: {
    appName: 'Dotori File Explorer',
    appSubtitle: '강력한 중복 파일 정리, 배치 리네임 & 초고속 다중 포맷 프리뷰 탐색기',
    badge: 'DFE',
    engineReady: '엔진 준비 완료',
    scanning: '탐색 및 분석 중...',
    drives: '드라이브 목록',
    quickAccess: '빠른 실행',
    bookmarks: '폴더 북마크',
    favorites: '파일 즐겨찾기',
    recent: '최근 방문 위치',
    noItems: '폴더가 비어 있습니다',
    itemCount: '개 항목',
    selectedCount: '개 선택됨',
    size: '크기',
    modified: '수정한 날짜',
    created: '만든 날짜',
    type: '유형',
    name: '이름',
    path: '경로',

    back: '뒤로',
    forward: '앞으로',
    up: '상위 폴더',
    refresh: '새로고침',
    newFolder: '새 폴더',
    newFile: '새 파일',
    searchPlaceholder: '현재 폴더 내 검색...',
    viewGrid: '큰 아이콘 보기',
    viewList: '자세히 보기',
    dualPane: '2분할 탐색기',
    singlePane: '단일 화면',
    openExternal: '기본 앱으로 실행',
    openInExplorer: 'Windows 탐색기에서 보기',
    copyPath: '경로 복사',
    delete: '삭제',
    rename: '이름 바꾸기',

    tabExplorer: '파일 탐색기',
    tabDuplicates: '중복 파일 제거',
    tabBatchRename: '대량 일괄 이름변경',
    tabDiskUsage: '용량 시각화 분석',
    tabFavorites: '즐겨찾기 보관함',

    previewTitle: '파일 즉시 미리보기',
    noFileSelected: '파일을 선택하면 우측 패널에 즉시 미리보기가 표시됩니다',
    unsupportedPreview: '이 파일 형식은 텍스트/미디어 미리보기를 직접 지원하지 않습니다. 아래 상세 메타데이터 및 해시 정보를 확인하세요.',
    zoomIn: '확대',
    zoomOut: '축소',
    rotate: '회전',
    dimensions: '해상도',
    play: '재생',
    pause: '일시정지',
    page: '페이지',
    lines: '줄 수',
    words: '단어 수',
    chars: '글자 수',
    copyCode: '코드 복사',
    codeCopied: '복사 완료!',
    rendered: '서식 뷰',
    raw: '원본 뷰',
    calculateHash: '해시 무결성 검증 (MD5/SHA256)',
    shredFile: '보안 완전 삭제 (복구 불가)',

    dupTitle: '중복 파일 정밀 검색 및 공간 회수',
    dupDesc: '용량과 MD5 해시를 고속 2단계로 분석하여 100% 동일한 파일을 찾아내고 용량을 확보합니다.',
    scanTarget: '검색 대상 폴더',
    browse: '찾아보기',
    minSize: '최소 파일 크기',
    extFilter: '파일 확장자 필터 (비우면 전체)',
    startScan: '중복 파일 검색 시작',
    stopScan: '검색 중지',
    dupFound: '발견된 중복 그룹',
    wastedSpace: '낭비 중인 저장공간',
    keepOldest: '가장 오래된 파일 남기기',
    keepNewest: '가장 최근 파일 남기기',
    keepShortest: '가장 짧은 경로 남기기',
    deselectAll: '선택 해제',
    deleteSelected: '선택된 중복 파일 정리',
    confirmDeleteDup: '선택한 중복 파일들을 정말로 영구 삭제하시겠습니까? 복구할 수 없습니다.',
    deleteSuccess: '중복 파일이 성공적으로 정리되었습니다!',
    noDuplicatesFound: '지정한 조건에서 중복 파일이 발견되지 않았습니다.',

    renameTitle: '파일명 대량 일괄 변환기',
    renameDesc: '수백, 수천 개의 파일명을 다양한 규칙(치환, 번호 부여, 접두/접미사, 대소문자, 날짜)으로 안전하게 미리보며 변경합니다.',
    renameModeFindReplace: '찾기 & 바꾸기',
    renameModeAddPrefixSuffix: '접두사 / 접미사',
    renameModeNumbering: '순번(번호) 매기기',
    renameModeCase: '대소문자 일괄 변환',
    renameModeDateTime: '날짜/시간 삽입',
    findText: '찾을 내용 (문자열 또는 정규식)',
    replaceText: '바꿀 내용',
    useRegex: '정규식(Regex) 활성화',
    prefix: '파일명 앞에 추가할 접두사',
    suffix: '파일명 뒤에 추가할 접미사',
    startNumber: '시작 번호',
    digits: '자리수 (예: 3자리 -> 001, 002)',
    caseLower: '소문자 (lowercase)',
    caseUpper: '대문자 (UPPERCASE)',
    caseTitle: '단어 첫글자 대문자 (Title Case)',
    caseCamel: '카멜 케이스 (camelCase)',
    caseKebab: '케밥 케이스 (kebab-case)',
    caseSnake: '스네이크 케이스 (snake_case)',
    previewChanges: '실시간 변경 미리보기',
    applyRename: '일괄 변경 실행',
    undoRename: '이전 이름으로 되돌리기 (Undo)',
    renameSuccess: '파일명 일괄 변경이 성공적으로 완료되었습니다!',
    conflictDetected: '경고: 중복된 파일명 또는 윈도우 금지 특수문자가 포함되어 있습니다.',
    originalName: '현재 파일명',
    newName: '새 파일명',

    diskTitle: '폴더/드라이브 용량 시각화 분석기',
    diskDesc: '현재 경로 내 하위 폴더와 파일들의 용량 점유율을 계산하여 디스크 용량을 많이 차지하는 대용량 항목을 즉시 시각화합니다.',
    folderBreakdown: '용량 점유율 랭킹',
    analyze: '용량 재분석',
    totalSize: '총 점유 용량',
    files: '파일',
    folders: '폴더',

    menuPortal: 'dotoritools.com (공식 포털)',
    menuCelebMyPet: 'celebmypet.com (셀럽마이펫)',
    menuTerms: '이용 약관 및 저작권 고지',
    menuBugReport: '버그 리포팅 (Dotori Flow)',
    menuAbout: 'About (앱 정보)',
    menuExit: '프로그램 닫기',
    menuTitle: 'Dotori 패밀리 메뉴',

    termsTitle: '이용 약관 및 저작권 고지',
    termsNoticeHeader: 'Dotori Tools 사용자 권리 및 정책 안내',
    termsContent: `[이용 약관 및 저작권 고지]

Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 저장하지 않습니다.
파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 악성코드 및 앱 본연의 기능과 무관한 코드가 전혀 포함되어 있지 않으며, 광고/스폰서 유도, 타 프로그램 설치 유도, 라이선스 침해 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.

앱 사용 과정에서 필수로 요구되는 네트워크 및 저장소 접근은 앱의 정상적인 기능 수행을 위한 최소한의 권한만을 사용합니다.

앱 제작자는 저작권이 있는 콘텐츠의 무단 도용, 복제, 배포, 공유를 엄격히 금지하며, 그러한 행위에 대해 어떠한 책임도 지지 않습니다.

사용자는 본 앱을 이용함에 있어 관련 법령 및 콘텐츠 제공자의 서비스 약관을 준수해야 합니다.
앱의 오용으로 인해 발생하는 법적 문제, 손해, 분쟁 등에 대한 책임은 사용자 본인에게 있습니다.`,
    agreeAndContinue: '약관에 동의하고 시작하기',
    close: '닫기',
    aboutTitle: 'About Dotori File Explorer',
    developer: '개발자 : leeshdang@gmail.com',
    versionLabel: '빌드 버전',
    featuresSummary: 'Dotori File Explorer (DFE)는 Windows 기본 탐색기를 뛰어넘는 초고속 반응형 데스크톱 파일 관리자입니다. 100% 동일한 중복 파일 탐색/정리, 강력한 대량 파일명 변경 엔진, 우측 패널의 즉시 미디어/코드/PDF 뷰어, 폴더별 용량 시각화 분석기를 완벽하게 통합 제공합니다.',
    viewTerms: '이용 약관 및 저작권 고지 확인',
    toggleSmartphone: '모바일 뷰 시뮬레이션 전환',
    smartphoneMode: '스마트폰 뷰 모드',
    wideMode: '와이드 데스크톱 뷰',
    cancel: '취소',
    confirm: '확인',
    success: '성공',
    error: '오류'
  },

  en: {
    appName: 'Dotori File Explorer',
    appSubtitle: 'High-performance Desktop File Explorer with Duplicate Cleaner, Batch Renamer & Instant Multi-Format Preview',
    badge: 'DFE',
    engineReady: 'Engine Ready',
    scanning: 'Scanning & Analyzing...',
    drives: 'Storage Drives',
    quickAccess: 'Quick Access',
    bookmarks: 'Bookmarks',
    favorites: 'Favorites',
    recent: 'Recent Locations',
    noItems: 'Folder is empty',
    itemCount: 'items',
    selectedCount: 'selected',
    size: 'Size',
    modified: 'Date Modified',
    created: 'Date Created',
    type: 'Type',
    name: 'Name',
    path: 'Path',

    back: 'Back',
    forward: 'Forward',
    up: 'Up',
    refresh: 'Refresh',
    newFolder: 'New Folder',
    newFile: 'New File',
    searchPlaceholder: 'Search in current folder...',
    viewGrid: 'Grid View',
    viewList: 'List View',
    dualPane: 'Dual Pane',
    singlePane: 'Single Pane',
    openExternal: 'Open with Default App',
    openInExplorer: 'Show in Windows Explorer',
    copyPath: 'Copy Path',
    delete: 'Delete',
    rename: 'Rename',

    tabExplorer: 'File Explorer',
    tabDuplicates: 'Duplicate Cleaner',
    tabBatchRename: 'Batch Renamer',
    tabDiskUsage: 'Storage Analyzer',
    tabFavorites: 'Favorites Vault',

    previewTitle: 'Instant File Preview',
    noFileSelected: 'Select any file to preview instantly in this panel',
    unsupportedPreview: 'Binary preview not directly supported. View metadata and hash below.',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    rotate: 'Rotate',
    dimensions: 'Dimensions',
    play: 'Play',
    pause: 'Pause',
    page: 'Page',
    lines: 'Lines',
    words: 'Words',
    chars: 'Chars',
    copyCode: 'Copy Code',
    codeCopied: 'Copied!',
    rendered: 'Rendered View',
    raw: 'Raw View',
    calculateHash: 'Calculate Checksums (MD5/SHA256)',
    shredFile: 'Secure File Shred (Irreversible)',

    dupTitle: 'Precision Duplicate File Search & Cleaner',
    dupDesc: 'Two-stage size & MD5 hash algorithm discovers 100% identical duplicates and reclaims wasted disk space.',
    scanTarget: 'Target Directory',
    browse: 'Browse',
    minSize: 'Minimum File Size',
    extFilter: 'Extension Filter (Empty for all)',
    startScan: 'Start Duplicate Scan',
    stopScan: 'Stop Scan',
    dupFound: 'Duplicate Groups Found',
    wastedSpace: 'Wasted Storage Space',
    keepOldest: 'Keep Oldest File',
    keepNewest: 'Keep Newest File',
    keepShortest: 'Keep Shortest Path',
    deselectAll: 'Deselect All',
    deleteSelected: 'Clean Selected Duplicates',
    confirmDeleteDup: 'Permanently delete selected duplicate files? This cannot be undone.',
    deleteSuccess: 'Duplicate files cleaned successfully!',
    noDuplicatesFound: 'No duplicate files found matching criteria.',

    renameTitle: 'Batch File Renaming Engine',
    renameDesc: 'Safely transform filenames in bulk with real-time preview, sequence numbering, replace, and undo support.',
    renameModeFindReplace: 'Find & Replace',
    renameModeAddPrefixSuffix: 'Prefix / Suffix',
    renameModeNumbering: 'Numbering Sequence',
    renameModeCase: 'Case Transformation',
    renameModeDateTime: 'Date / Time Insert',
    findText: 'Find Text (or Regex)',
    replaceText: 'Replace With',
    useRegex: 'Enable Regular Expressions',
    prefix: 'Add to prefix',
    suffix: 'Add to suffix',
    startNumber: 'Start Number',
    digits: 'Padding Digits (e.g. 3 -> 001)',
    caseLower: 'lowercase',
    caseUpper: 'UPPERCASE',
    caseTitle: 'Title Case',
    caseCamel: 'camelCase',
    caseKebab: 'kebab-case',
    caseSnake: 'snake_case',
    previewChanges: 'Live Preview',
    applyRename: 'Apply Renaming',
    undoRename: 'Undo Last Renaming',
    renameSuccess: 'Batch rename completed successfully!',
    conflictDetected: 'Warning: Conflict or invalid characters detected in target names.',
    originalName: 'Original Name',
    newName: 'New Name',

    diskTitle: 'Storage Usage Visualizer',
    diskDesc: 'Analyze and visualize disk consumption to instantly identify massive storage hogs.',
    folderBreakdown: 'Size Consumption Ranking',
    analyze: 'Re-Analyze',
    totalSize: 'Total Folder Size',
    files: 'Files',
    folders: 'Folders',

    menuPortal: 'dotoritools.com (Official Portal)',
    menuCelebMyPet: 'celebmypet.com (CelebMyPet)',
    menuTerms: 'Terms of Use & Copyright Notice',
    menuBugReport: 'Bug Report (Dotori Flow)',
    menuAbout: 'About (App Info)',
    menuExit: 'Exit Application',
    menuTitle: 'Dotori Family Menu',

    termsTitle: 'Terms of Use & Copyright Notice',
    termsNoticeHeader: 'Dotori Tools Privacy & Legal Commitment',
    termsContent: `[Terms of Use and Copyright Notice]

All Dotori Tools applications do NOT collect, record, or transmit any user personal information or usage statistics.
There is zero backdoor, telemetry, advertising injection, sponsor installation, or third-party tracking code.

Any storage and network access requested during execution is strictly used for core operational requirements.

The application creator strictly prohibits unauthorized copying, distribution, or reproduction of copyrighted materials and bears no responsibility for user violations.

Users must comply with relevant legal provisions and terms of service. All responsibilities for misuse remain with the user.`,
    agreeAndContinue: 'Agree and Continue',
    close: 'Close',
    aboutTitle: 'About Dotori File Explorer',
    developer: 'Developer: leeshdang@gmail.com',
    versionLabel: 'Build Version',
    featuresSummary: 'Dotori File Explorer (DFE) is a premium desktop file management environment featuring 100% accurate duplicate file cleanup, multi-rule batch renaming, instant right-panel previews for documents, code, images, and videos, plus storage consumption visualizers.',
    viewTerms: 'View Terms & Copyright Notice',
    toggleSmartphone: 'Toggle Smartphone View Simulation',
    smartphoneMode: 'Smartphone View Mode',
    wideMode: 'Wide Desktop View',
    cancel: 'Cancel',
    confirm: 'Confirm',
    success: 'Success',
    error: 'Error'
  },

  ja: {
    appName: 'Dotori File Explorer',
    appSubtitle: '重複ファイル削除・一括リネーム・超高速マルチプレビュー対応の次世代ファイル探索機',
    badge: 'DFE',
    engineReady: 'エンジン準備完了',
    scanning: 'スキャン及び解析中...',
    drives: 'ドライブ一覧',
    quickAccess: 'クイックアクセス',
    bookmarks: 'フォルダブックマーク',
    favorites: 'お気に入りファイル',
    recent: '最近開いた場所',
    noItems: 'フォルダは空です',
    itemCount: '項目',
    selectedCount: '選択中',
    size: 'サイズ',
    modified: '更新日時',
    created: '作成日時',
    type: '種類',
    name: '名前',
    path: 'パス',

    back: '戻る',
    forward: '進む',
    up: '上の階層へ',
    refresh: '更新',
    newFolder: '新規フォルダ',
    newFile: '新規ファイル',
    searchPlaceholder: '現在のフォルダ内を検索...',
    viewGrid: 'アイコン表示',
    viewList: '詳細表示',
    dualPane: '2画面分割表示',
    singlePane: '単一画面',
    openExternal: '既定のアプリで開く',
    openInExplorer: 'エクスプローラーで表示',
    copyPath: 'パスをコピー',
    delete: '削除',
    rename: '名前の変更',

    tabExplorer: 'ファイル探索機',
    tabDuplicates: '重複ファイル整理',
    tabBatchRename: '一括リネーム',
    tabDiskUsage: '容量視覚化分析',
    tabFavorites: 'お気に入り保管庫',

    previewTitle: 'ファイル即時プレビュー',
    noFileSelected: 'ファイルを選択すると右側パネルにプレビューが表示されます',
    unsupportedPreview: '直接プレビューに対応していません。下記のメタデータをご確認ください。',
    zoomIn: '拡大',
    zoomOut: '縮小',
    rotate: '回転',
    dimensions: '解像度',
    play: '再生',
    pause: '一時停止',
    page: 'ページ',
    lines: '行数',
    words: '単語数',
    chars: '文字数',
    copyCode: 'コードをコピー',
    codeCopied: 'コピー完了!',
    rendered: '書式ビュー',
    raw: '原本文',
    calculateHash: 'ハッシュ値計算 (MD5/SHA256)',
    shredFile: '完全抹消 (復元不可)',

    dupTitle: '重複ファイル高精度検索＆ディスク容量回収',
    dupDesc: 'サイズとMD5ハッシュの2段階スキャンで完全一致の重複ファイルを検出し、無駄なストレージを解放します。',
    scanTarget: '検索対象フォルダ',
    browse: '参照',
    minSize: '最小ファイルサイズ',
    extFilter: '拡張子フィルター',
    startScan: '重複検索開始',
    stopScan: '検索停止',
    dupFound: '検出グループ',
    wastedSpace: '浪費されている容量',
    keepOldest: '最古のファイルを保持',
    keepNewest: '最新のファイルを保持',
    keepShortest: '最短パスを保持',
    deselectAll: '全選択解除',
    deleteSelected: '選択した重複ファイルを削除',
    confirmDeleteDup: '選択した重複ファイルを完全に削除しますか？元に戻すことはできません。',
    deleteSuccess: '重複ファイルの整理が完了しました！',
    noDuplicatesFound: '該当する重複ファイルは見つかりませんでした。',

    renameTitle: 'ファイル名一括変更ツール',
    renameDesc: '複数のファイル名を置換、連番、接頭辞/接尾辞、大文字小文字変換などのルールで安全にプレビューしながら変更します。',
    renameModeFindReplace: '検索と置換',
    renameModeAddPrefixSuffix: '接頭辞 / 接尾辞',
    renameModeNumbering: '連番付与',
    renameModeCase: '大文字/小文字変換',
    renameModeDateTime: '日時挿入',
    findText: '検索文字列 (または正規表現)',
    replaceText: '置換後の文字列',
    useRegex: '正規表現を有効化',
    prefix: '先頭に追加する文字',
    suffix: '末尾に追加する文字',
    startNumber: '開始番号',
    digits: '桁数 (例: 3桁 -> 001)',
    caseLower: '小文字 (lowercase)',
    caseUpper: '大文字 (UPPERCASE)',
    caseTitle: '単語の先頭を大文字 (Title Case)',
    caseCamel: 'キャメルケース (camelCase)',
    caseKebab: 'ケバブケース (kebab-case)',
    caseSnake: 'スネークケース (snake_case)',
    previewChanges: 'リアルタイム変更プレビュー',
    applyRename: '一括変更を適用',
    undoRename: '元に戻す (Undo)',
    renameSuccess: 'ファイル名の一括変更が完了しました！',
    conflictDetected: '警告: ファイル名の重複または禁止文字が含まれています。',
    originalName: '元のファイル名',
    newName: '新しいファイル名',

    diskTitle: 'フォルダ容量視覚化アナライザー',
    diskDesc: '各フォルダとファイルの容量占有率を可視化し、ディスクを圧迫している大きな項目を即座に特定します。',
    folderBreakdown: '容量占有ランキング',
    analyze: '再分析',
    totalSize: '総容量',
    files: 'ファイル',
    folders: 'フォルダ',

    menuPortal: 'dotoritools.com (公式ポータル)',
    menuCelebMyPet: 'celebmypet.com (CelebMyPet)',
    menuTerms: '利用規約および著作権告知',
    menuBugReport: 'バグリポート (Dotori Flow)',
    menuAbout: 'About (アプリ情報)',
    menuExit: 'プログラムを終了',
    menuTitle: 'Dotori ファミリーメニュー',

    termsTitle: '利用規約および著作権告知',
    termsNoticeHeader: 'Dotori Tools 利用規約とプライバシー方針',
    termsContent: `【利用規約及び著作権告知】

Dotoritoolsのすべてのアプリは、ユーザーの個人情報を一切収集または保存しません。
外部へのファイル流出、利用統計（usage data）の収集、バックドア、マルウェア、広告等は完全に排除されています。

アプリ使用時に求められるストレージやネットワークアクセスは、正常な機能実行のための最小限の権限のみを使用します。

著作権を有するコンテンツの無断転載・複製・再配布は厳格に禁止されており、開発者はいかなる責任も負いません。ユーザー本人の責任において法令を遵守してご利用ください。`,
    agreeAndContinue: '同意して利用開始',
    close: '閉じる',
    aboutTitle: 'About Dotori File Explorer',
    developer: '開発者 : leeshdang@gmail.com',
    versionLabel: 'ビルドバージョン',
    featuresSummary: 'Dotori File Explorer (DFE) は、重複ファイル検索・削除、一括リネーム、右パネルでの動画/画像/PDF/コード即時プレビュー、容量視覚化分析を備えた高機能ファイルエクスプローラーです。',
    viewTerms: '利用規約と著作権告知を確認',
    toggleSmartphone: 'スマートフォン表示切替',
    smartphoneMode: 'スマホ表示モード',
    wideMode: 'ワイド表示モード',
    cancel: 'キャンセル',
    confirm: '確認',
    success: '成功',
    error: 'エラー'
  },

  zh: {
    appName: 'Dotori File Explorer',
    appSubtitle: '配备重复文件清理、批量重命名与全格式极速右侧预览的现代化桌面文件管理器',
    badge: 'DFE',
    engineReady: '引擎准备就绪',
    scanning: '正在扫描分析...',
    drives: '驱动器列表',
    quickAccess: '快速访问',
    bookmarks: '文件夹书签',
    favorites: '收藏夹文件',
    recent: '最近访问位置',
    noItems: '文件夹为空',
    itemCount: '个项目',
    selectedCount: '已选定',
    size: '大小',
    modified: '修改日期',
    created: '创建日期',
    type: '类型',
    name: '名称',
    path: '路径',

    back: '后退',
    forward: '前进',
    up: '向上',
    refresh: '刷新',
    newFolder: '新建文件夹',
    newFile: '新建文件',
    searchPlaceholder: '在当前目录中搜索...',
    viewGrid: '图标视图',
    viewList: '列表详细视图',
    dualPane: '双面板模式',
    singlePane: '单面板模式',
    openExternal: '使用默认程序打开',
    openInExplorer: '在文件资源管理器中显示',
    copyPath: '复制完整路径',
    delete: '删除',
    rename: '重命名',

    tabExplorer: '文件探索器',
    tabDuplicates: '重复文件清理',
    tabBatchRename: '批量重命名',
    tabDiskUsage: '存储占用分析',
    tabFavorites: '收藏夹保险箱',

    previewTitle: '即时文件预览',
    noFileSelected: '在左侧点击任何文件，右侧面板将立即加载预览',
    unsupportedPreview: '无法直接预览二进制内容，请在下方查看文件属性及哈希值。',
    zoomIn: '放大',
    zoomOut: '缩小',
    rotate: '旋转',
    dimensions: '分辨率',
    play: '播放',
    pause: '暂停',
    page: '页码',
    lines: '行数',
    words: '字数',
    chars: '字符数',
    copyCode: '复制代码',
    codeCopied: '已复制!',
    rendered: '渲染视图',
    raw: '源代码',
    calculateHash: '校验哈希值 (MD5/SHA256)',
    shredFile: '安全彻底粉碎 (不可恢复)',

    dupTitle: '高精度重复文件扫描与存储回收',
    dupDesc: '通过文件大小与MD5哈希两阶段极速比对，找出完全一致的重复文件，释放宝贵硬盘空间。',
    scanTarget: '扫描目标文件夹',
    browse: '浏览',
    minSize: '最小文件大小',
    extFilter: '扩展名过滤 (留空为全部)',
    startScan: '开始扫描重复文件',
    stopScan: '停止扫描',
    dupFound: '已发现重复文件组',
    wastedSpace: '浪费的磁盘空间',
    keepOldest: '保留最旧文件',
    keepNewest: '保留最新文件',
    keepShortest: '保留最短路径',
    deselectAll: '全部取消选择',
    deleteSelected: '清理选中的重复项',
    confirmDeleteDup: '确定彻底删除选中的重复文件吗？此操作不可逆。',
    deleteSuccess: '重复文件清理成功！',
    noDuplicatesFound: '未发现符合条件的重复文件。',

    renameTitle: '批量文件重命名工具',
    renameDesc: '支持查找替换、序号递增、前后缀、大小写转换等规则，实时对比预览并支持一键撤销。',
    renameModeFindReplace: '查找与替换',
    renameModeAddPrefixSuffix: '前缀 / 后缀',
    renameModeNumbering: '序号递增',
    renameModeCase: '大小写转换',
    renameModeDateTime: '插入日期时间',
    findText: '查找内容 (或正则表达式)',
    replaceText: '替换为',
    useRegex: '启用正则表达式',
    prefix: '添加前缀',
    suffix: '添加后缀',
    startNumber: '起始序号',
    digits: '补零位数 (如: 3位 -> 001)',
    caseLower: '全部小写 (lowercase)',
    caseUpper: '全部大写 (UPPERCASE)',
    caseTitle: '首字母大写 (Title Case)',
    caseCamel: '驼峰命名 (camelCase)',
    caseKebab: '短横线连字符 (kebab-case)',
    caseSnake: '下划线命名 (snake_case)',
    previewChanges: '实时效果预览',
    applyRename: '应用重命名',
    undoRename: '撤销上一次重命名 (Undo)',
    renameSuccess: '批量重命名已成功完成！',
    conflictDetected: '警告: 目标文件名存在冲突或包含非法特殊字符。',
    originalName: '原文件名',
    newName: '新文件名',

    diskTitle: '磁盘与目录存储占用分析器',
    diskDesc: '计算当前路径下各子目录及文件的容量分布，迅速揪出占用磁盘空间的超级大文件。',
    folderBreakdown: '空间占用排名',
    analyze: '重新分析',
    totalSize: '总目录大小',
    files: '文件',
    folders: '文件夹',

    menuPortal: 'dotoritools.com (官方门户)',
    menuCelebMyPet: 'celebmypet.com (CelebMyPet)',
    menuTerms: '使用条款与版权声明',
    menuBugReport: '缺陷反馈 (Dotori Flow)',
    menuAbout: 'About (应用信息)',
    menuExit: '退出程序',
    menuTitle: 'Dotori 家族菜单',

    termsTitle: '使用条款与版权声明',
    termsNoticeHeader: 'Dotori Tools 隐私及法律政策',
    termsContent: `【使用条款及版权声明】

Dotoritools 的所有应用程序绝对不收集、记录或上传任何用户个人隐私信息或使用统计数据。
程序内绝不包含任何后门、遥测代码、恶意软件、广告插件或第三方捆绑程序。

程序运行过程中请求的存储与网络访问权限仅用于核心业务功能的最低必要需求。

严禁利用本工具从事侵犯第三方版权之行为，开发者概不承担任何连带责任。用户须严格遵守相关法律法规。`,
    agreeAndContinue: '同意条款并开始使用',
    close: '关闭',
    aboutTitle: 'About Dotori File Explorer',
    developer: '开发者邮箱 : leeshdang@gmail.com',
    versionLabel: '编译版本号',
    featuresSummary: 'Dotori File Explorer (DFE) 是一款集高精度重复文件清理、多规则批量改名、右侧全能媒体与代码即时预览、目录空间占用树形分析于一体的高性能桌面文件管理器。',
    viewTerms: '查看使用条款与版权声明',
    toggleSmartphone: '切换手机视图模拟',
    smartphoneMode: '手机视图模式',
    wideMode: '宽屏桌面模式',
    cancel: '取消',
    confirm: '确认',
    success: '成功',
    error: '错误'
  }
};

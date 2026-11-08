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

export const translations = {
  ko: {
    appName: 'Dotori Image Converter',
    appSubTitle: '100% 무손실 & 원본 해상도 유지 WebP·AVIF 이미지 변환기',
    appPrefix: 'DIC',

    // Header & Hamburger Menu
    menuTitle: '메뉴',
    portalLink: 'dotoritools.com 바로가기',
    celebLink: 'celebmypet.com 바로가기',
    themeSelection: '테마 선택',
    themeDark: '도토리 다크',
    themeLight: 'Fresh white',
    termsAndCopyright: '이용 약관 및 저작권 고지',
    bugReport: '버그 리포팅 (Dotori Flow)',
    aboutApp: 'About (앱 정보)',
    closeApp: '프로그램 닫기',
    closeConfirm: 'Dotori Image Converter를 종료하시겠습니까?',

    // Status pill & View toggle
    statusReady: '엔진 대기중',
    statusConverting: '변환 처리중...',
    statusDone: '변환 완료',
    smartphoneView: '스마트폰 프레임 뷰',
    desktopView: '데스크톱 와이드 뷰',

    // Core Value Proposition Banner
    guaranteeTitle: '100% 원본 해상도 & 품질 무손실 보장',
    guaranteeDesc: '열리지 않는 WebP, AVIF, SVG, BMP 이미지를 1픽셀 왜곡 없이 원본 그대로 어디서나 열리는 JPG/PNG로 변환합니다. 모든 작업은 외부 서버 전송 없이 100% 사용자 PC 로컬에서 0.1초 만에 안전하게 실행됩니다.',

    // Dropzone
    dropTitle: '변환할 이미지 파일을 이곳에 끌어다 놓으세요',
    dropSub: '폴더 통째로 또는 여러 개 파일을 한 번에 선택/드래그 (Ctrl + V 붙여넣기 지원)',
    dropSupported: '지원 형식: WebP, AVIF, SVG, BMP, TIFF, ICO, PNG, JPG, GIF 등 (다중 파일 및 폴더 일괄 선택 지원)',
    selectFilesBtn: '파일 복수 선택하기',
    selectFolderBtn: '폴더 통째로 선택하기',

    // Actions Bar
    totalFiles: '총 {count}개 파일',
    completedCount: '{count}개 완료',
    convertAllJpg: '전체 JPG로 변환 (100% 최고품질)',
    convertAllPng: '전체 PNG로 변환 (100% 무손실)',
    downloadAllZip: '모두 ZIP으로 다운로드',
    clearAll: '목록 비우기',
    clearConfirm: '추가된 모든 이미지 목록을 비우시겠습니까?',

    // File Card
    original: '원본',
    converted: '변환됨',
    exactResolution: '1:1 동일 해상도',
    waiting: '대기중',
    converting: '변환중...',
    complete: '완료',
    error: '오류',
    targetFormat: '변환 포맷',
    downloadSingle: '다운로드',
    removeFile: '제거',
    comparePreview: '미리보기 & 비교',

    // Preview Modal
    previewTitle: '원본 vs 변환 결과 1:1 비교',
    previewResolutionNotice: '가로·세로 픽셀 해상도가 100% 원본과 동일하게 보존되었습니다.',
    close: '닫기',
    download: '다운로드',

    // Terms & Legal Notice
    termsModalTitle: '이용 약관 및 저작권 고지',
    termsAgreeBtn: '동의하고 시작하기',
    termsAgreedNotice: '이용 약관에 동의하셨습니다.',
    zeroDataNotice: '엄격한 개인정보 완전 미수집 원칙 (Zero Data Collection)',
    zeroDataDesc: 'Dotoritools의 모든 앱은 사용자의 어떠한 개인정보나 파일도 수집 또는 외부 서버로 전송하지 않습니다. 모든 변환 작업은 사용자의 로컬 환경에서만 안전하게 수행됩니다.',

    // About Modal
    aboutTitle: 'About Dotori Image Converter',
    developer: '개발자 : leeshdang@gmail.com',
    allRightsReserved: 'All rights reserved © 2026 Dotori Tools',
    officialPortal: '공식 포털: dotoritools.com',
  },
  en: {
    appName: 'Dotori Image Converter',
    appSubTitle: '100% Lossless & Exact Resolution WebP / AVIF Image Converter',
    appPrefix: 'DIC',

    // Header & Hamburger Menu
    menuTitle: 'Menu',
    portalLink: 'Visit dotoritools.com',
    celebLink: 'Visit celebmypet.com',
    themeSelection: 'Theme',
    themeDark: 'Dotori Dark',
    themeLight: 'Fresh White',
    termsAndCopyright: 'Terms of Service & Copyright Notice',
    bugReport: 'Bug Report (Dotori Flow)',
    aboutApp: 'About (App Info)',
    closeApp: 'Close Program',
    closeConfirm: 'Do you want to exit Dotori Image Converter?',

    // Status pill & View toggle
    statusReady: 'Engine Ready',
    statusConverting: 'Converting...',
    statusDone: 'Conversion Complete',
    smartphoneView: 'Smartphone Frame View',
    desktopView: 'Desktop Wide View',

    // Core Value Proposition Banner
    guaranteeTitle: '100% Exact Resolution & Lossless Quality Guaranteed',
    guaranteeDesc: 'Convert WebP, AVIF, SVG, BMP files that fail to open into universal JPG/PNG without losing a single pixel. Zero server upload: all conversions run 100% securely inside your local machine in 0.1 seconds.',

    // Dropzone
    dropTitle: 'Drag & drop image files here',
    dropSub: 'Select/drag entire folders or multiple files at once (Ctrl + V paste supported)',
    dropSupported: 'Supported formats: WebP, AVIF, SVG, BMP, TIFF, ICO, PNG, JPG, GIF (Multi-file & folder batch support)',
    selectFilesBtn: 'Select Multiple Files',
    selectFolderBtn: 'Select Entire Folder',

    // Actions Bar
    totalFiles: '{count} total files',
    completedCount: '{count} completed',
    convertAllJpg: 'Convert All to JPG (100% Max Quality)',
    convertAllPng: 'Convert All to PNG (100% Lossless)',
    downloadAllZip: 'Download All as ZIP',
    clearAll: 'Clear All',
    clearConfirm: 'Are you sure you want to clear all loaded images?',

    // File Card
    original: 'Original',
    converted: 'Converted',
    exactResolution: '1:1 Exact Resolution',
    waiting: 'Waiting',
    converting: 'Converting...',
    complete: 'Done',
    error: 'Error',
    targetFormat: 'Target Format',
    downloadSingle: 'Download',
    removeFile: 'Remove',
    comparePreview: 'Preview & Compare',

    // Preview Modal
    previewTitle: '1:1 Original vs Converted Preview',
    previewResolutionNotice: 'Pixel width and height are 100% preserved identical to original.',
    close: 'Close',
    download: 'Download',

    // Terms & Legal Notice
    termsModalTitle: 'Terms of Service & Legal Notice',
    termsAgreeBtn: 'Agree & Get Started',
    termsAgreedNotice: 'You have agreed to the terms of service.',
    zeroDataNotice: 'Strict Zero Data Collection Policy',
    zeroDataDesc: 'None of the Dotori Tools apps collect or transmit any user data or images to external servers. All operations execute strictly on your local device.',

    // About Modal
    aboutTitle: 'About Dotori Image Converter',
    developer: 'Developer: leeshdang@gmail.com',
    allRightsReserved: 'All rights reserved © 2026 Dotori Tools',
    officialPortal: 'Official Portal: dotoritools.com',
  },
  ja: {
    appName: 'Dotori Image Converter',
    appSubTitle: '100%無劣化＆元解像度完全維持 WebP・AVIF 画像変換ツール',
    appPrefix: 'DIC',

    // Header & Hamburger Menu
    menuTitle: 'メニュー',
    portalLink: 'dotoritools.com を開く',
    celebLink: 'celebmypet.com を開く',
    themeSelection: 'テーマ選択',
    themeDark: 'ドングリダーク',
    themeLight: 'Fresh white',
    termsAndCopyright: '利用規約および著作権告知',
    bugReport: 'バグレポート (Dotori Flow)',
    aboutApp: 'About (アプリ情報)',
    closeApp: 'プログラムを終了',
    closeConfirm: 'Dotori Image Converterを終了しますか？',

    // Status pill & View toggle
    statusReady: 'エンジン待機中',
    statusConverting: '変換処理中...',
    statusDone: '変換完了',
    smartphoneView: 'スマートフォン表示',
    desktopView: 'デスクトップワイド表示',

    // Core Value Proposition Banner
    guaranteeTitle: '100%元解像度＆画質無劣化保証',
    guaranteeDesc: '開けないWebP、AVIF、SVG、BMP画像を1ピクセルの歪みもなく元のまま、どこでも開けるJPG/PNGへ変換します。外部サーバー送信なしで100%ローカル実行されます。',

    // Dropzone
    dropTitle: '変換したい画像ファイルをここにドラッグ＆ドロップ',
    dropSub: 'フォルダーごと、または複数ファイルを一括選択/ドラッグ＆ドロップ (Ctrl+V貼り付け対応)',
    dropSupported: '対応形式: WebP, AVIF, SVG, BMP, TIFF, ICO, PNG, JPG, GIF 等 (複数ファイル＆フォルダー一括選択対応)',
    selectFilesBtn: '複数ファイルを選択',
    selectFolderBtn: 'フォルダーごと一括選択',

    // Actions Bar
    totalFiles: '合計 {count}個',
    completedCount: '{count}個 完了',
    convertAllJpg: 'すべてJPGに一括変換 (100%最高画質)',
    convertAllPng: 'すべてPNGに一括変換 (100%無劣化)',
    downloadAllZip: 'すべてZIPでダウンロード',
    clearAll: 'リストをクリア',
    clearConfirm: 'すべての画像リストをクリアしますか？',

    // File Card
    original: '元画像',
    converted: '変換後',
    exactResolution: '1:1 同一解像度',
    waiting: '待機中',
    converting: '変換中...',
    complete: '完了',
    error: 'エラー',
    targetFormat: '変換形式',
    downloadSingle: '保存',
    removeFile: '削除',
    comparePreview: 'プレビュー比較',

    // Preview Modal
    previewTitle: '元画像 vs 変換結果 1:1 比較',
    previewResolutionNotice: '横幅・縦幅ピクセル解像度が100%元画像と同一に保持されています。',
    close: '閉じる',
    download: 'ダウンロード',

    // Terms & Legal Notice
    termsModalTitle: '利用規約および著作権告知',
    termsAgreeBtn: '同意して始める',
    termsAgreedNotice: '利用規約に同意済みです。',
    zeroDataNotice: '厳格なユーザーデータ完全未収集原則 (Zero Data Collection)',
    zeroDataDesc: 'Dotori Toolsのすべてのアプリはユーザーのいかなる個人情報や画像も収集・外部送信しません。',

    // About Modal
    aboutTitle: 'About Dotori Image Converter',
    developer: '開発者 : leeshdang@gmail.com',
    allRightsReserved: 'All rights reserved © 2026 Dotori Tools',
    officialPortal: '公式ポータル: dotoritools.com',
  },
  zh: {
    appName: 'Dotori Image Converter',
    appSubTitle: '100%无损且完美保持原始分辨率的 WebP / AVIF 图像转换器',
    appPrefix: 'DIC',

    // Header & Hamburger Menu
    menuTitle: '菜单',
    portalLink: '访问 dotoritools.com',
    celebLink: '访问 celebmypet.com',
    themeSelection: '主题选择',
    themeDark: '橡果深色',
    themeLight: 'Fresh white',
    termsAndCopyright: '使用条款与版权声明',
    bugReport: '错误反馈 (Dotori Flow)',
    aboutApp: 'About (关于应用)',
    closeApp: '关闭程序',
    closeConfirm: '确定要退出 Dotori Image Converter 吗？',

    // Status pill & View toggle
    statusReady: '引擎就绪',
    statusConverting: '正在转换...',
    statusDone: '转换完成',
    smartphoneView: '智能手机框架视图',
    desktopView: '桌面宽屏视图',

    // Core Value Proposition Banner
    guaranteeTitle: '100% 原始分辨率 & 零画质损耗保证',
    guaranteeDesc: '将无法打开的 WebP、AVIF、SVG、BMP 图像不失真地转换为在任何地方都能打开的 JPG/PNG。无需上传服务器，100% 本地安全快速运行。',

    // Dropzone
    dropTitle: '将要转换的图像文件拖放到此处',
    dropSub: '支持选择/拖放整个文件夹或多个文件 (支持 Ctrl + V 粘贴)',
    dropSupported: '支持格式: WebP, AVIF, SVG, BMP, TIFF, ICO, PNG, JPG, GIF 等 (支持多文件及文件夹批量选择)',
    selectFilesBtn: '选择多个文件',
    selectFolderBtn: '选择整个文件夹',

    // Actions Bar
    totalFiles: '共 {count} 个文件',
    completedCount: '{count} 个已完成',
    convertAllJpg: '批量转换为 JPG (100% 最高画质)',
    convertAllPng: '批量转换为 PNG (100% 无损)',
    downloadAllZip: '全部打包为 ZIP 下载',
    clearAll: '清空列表',
    clearConfirm: '确定要清空所有已添加的图像吗？',

    // File Card
    original: '原图',
    converted: '已转换',
    exactResolution: '1:1 相同分辨率',
    waiting: '等待中',
    converting: '转换中...',
    complete: '完成',
    error: '错误',
    targetFormat: '目标格式',
    downloadSingle: '下载',
    removeFile: '删除',
    comparePreview: '预览对比',

    // Preview Modal
    previewTitle: '原图 vs 转换结果 1:1 对比',
    previewResolutionNotice: '宽度和高度像素分辨率与原始图像 100% 保持完全一致。',
    close: '关闭',
    download: '下载',

    // Terms & Legal Notice
    termsModalTitle: '使用条款与版权声明',
    termsAgreeBtn: '同意并开始使用',
    termsAgreedNotice: '您已同意使用条款。',
    zeroDataNotice: '严格的零用户数据收集原则 (Zero Data Collection)',
    zeroDataDesc: 'Dotori Tools 的所有应用均不会收集或上传用户的任何个人数据或图片至外部服务器。',

    // About Modal
    aboutTitle: 'About Dotori Image Converter',
    developer: '开发者: leeshdang@gmail.com',
    allRightsReserved: 'All rights reserved © 2026 Dotori Tools',
    officialPortal: '官方门户: dotoritools.com',
  },
};


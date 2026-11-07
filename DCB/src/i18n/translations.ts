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

import { Language } from '../types';

export const translations = {
  ko: {
    appTitle: 'Dotori Clip Board',
    appSubtitle: '개발자 전용 스마트 클립보드 매니저 & 코드 변환 툴킷',
    engineActive: '클립보드 감시 활성',
    enginePaused: '클립보드 감시 일시중지',
    smartphoneView: '스마트폰 뷰',
    wideView: '와이드 모니터 뷰',
    quickCapture: '클립보드 즉시 가져오기',
    manualAdd: '직접 클립 추가',
    devTools: '개발자 생성기 & 도구',
    
    // Search & Filters
    searchPlaceholder: '클립 내용, 태그(#), 메모 검색... (정규식 지원)',
    filterAll: '전체 클립',
    filterPinned: '즐겨찾기 보관함',
    filterCode: '소스 코드',
    filterJson: 'JSON',
    filterImage: '이미지 / 스크린샷',
    filterColor: '색상 코드',
    filterUrl: 'URL & API',
    filterLibrary: '스니펫 라이브러리',

    // Sort
    sortNewest: '최신순',
    sortOldest: '과거순',
    sortSize: '글자수 많은 순',
    sortCopies: '자주 복사한 순',

    // Batch Actions
    selectedCount: '개 선택됨',
    mergeSelected: '선택 항목 병합 복사',
    deleteSelected: '선택 삭제',
    pinSelected: '선택 고정',
    unpinSelected: '선택 고정 해제',
    clearAll: '기록 전체 비우기',
    clearAllConfirm: '저장된 모든 클립 기록을 삭제하시겠습니까? (고정된 항목 제외)',

    // Clip Card
    copiedToast: '클립보드에 복사되었습니다!',
    copyBtn: '복사',
    pinBtn: '고정',
    unpinBtn: '고정 해제',
    deleteBtn: '삭제',
    chars: '자',
    lines: '줄',
    detectedAs: '감지된 형식',
    secretDetected: '민감한 보안 키 감지됨',
    unmaskSecret: '비밀 값 표시',
    maskSecret: '마스킹 보호',
    editNote: '메모 편집',
    notePlaceholder: '메모 또는 설명 입력...',
    addTag: '+ 태그',
    tagPlaceholder: '태그 입력 후 Enter',

    // Detail Panel
    detailTitle: '클립 상세 & 실시간 변환기',
    noClipSelected: '좌측 목록에서 클립을 선택하면 상세 내용과 원클릭 개발자 변환 도구를 사용할 수 있습니다.',
    tabPreview: '코드 / 텍스트 미리보기',
    tabJson: 'JSON 뷰어',
    tabJwt: 'JWT 분석기',
    tabColor: '색상 변환기',
    tabImage: '이미지 뷰어',
    tabTransforms: '개발자 변환 툴킷',
    copyToOS: '운영체제 클립보드로 복사',
    saveChanges: '변경사항 저장',

    // Transforms
    transformJsonGroup: 'JSON 포맷팅 및 변환',
    jsonPrettify2: 'JSON 정리 (2 Spaces)',
    jsonPrettify4: 'JSON 정리 (4 Spaces)',
    jsonMinify: 'JSON 압축 (Minify)',
    jsonToTs: 'TypeScript Interface 생성',
    jsonEscape: 'JSON 이스케이프 문자열화',
    jsonUnescape: 'JSON 언이스케이프 복원',

    transformEncodingGroup: '인코딩 & 디코딩',
    b64Encode: 'Base64 인코딩',
    b64Decode: 'Base64 디코딩',
    urlEncode: 'URL Encode (URI Component)',
    urlDecode: 'URL Decode',
    htmlEncode: 'HTML 엔티티 인코딩',
    htmlDecode: 'HTML 엔티티 디코딩',
    jwtDecode: 'JWT 토큰 디코딩',

    transformCaseGroup: '네이밍 케이스 변환',
    caseCamel: 'camelCase',
    casePascal: 'PascalCase',
    caseSnake: 'snake_case',
    caseConstant: 'CONSTANT_CASE',
    caseKebab: 'kebab-case',
    caseTitle: 'Title Case',

    transformCleanGroup: '코드 & 텍스트 정리',
    cleanTrim: '좌우 공백 제거 (Trim)',
    cleanRemoveEmpty: '빈 줄 제거',
    cleanDeduplicate: '중복 줄 제거',
    cleanSortAsc: '가나다순 정렬 (A-Z)',
    cleanSortDesc: '역순 정렬 (Z-A)',
    cleanStripComments: '코드 주석 제거 (//, /* */, #)',
    cleanQuoteComma: '따옴표 감싸기 및 쉼표 연결 (IN 쿼리 / 배열용)',

    transformGenGroup: '코드 변환 & 생성기',
    genUuid: 'UUID v4 생성',
    genHash: '해시 계산 (MD5 / SHA256)',
    genTimestamp: 'Unix 타임스탬프 ↔ ISO 날짜',
    genCurlToFetch: 'cURL ➔ JS fetch() 변환',

    // Menu
    menuPortal: 'dotoritools.com',
    menuPet: 'celebmypet.com',
    menuTerms: '이용 약관 및 저작권 고지',
    menuBug: '버그 리포팅 (Dotori Flow)',
    menuAbout: 'About (앱 정보)',
    menuExit: '프로그램 닫기',
    menuExport: '데이터 내보내기 (JSON/MD/TXT)',
    menuImport: '데이터 가져오기 (JSON)',
    language: '언어 선택',

    // Terms Notice
    termsTitle: '이용 약관 및 저작권 고지',
    termsAgreeBtn: '동의하고 시작하기',
    termsCloseBtn: '닫기',
    termsNoticeText: `[이용 약관 및 저작권 고지]

Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 저장하지 않습니다.
파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 악성코드 및 앱 본연의 기능과 무관한 코드가 전혀 포함되어 있지 않으며, 광고/스폰서 유도, 타 프로그램 설치 유도, 라이선스 침해 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.

앱 사용 과정에서 필수로 요구되는 네트워크 및 저장소 접근은 앱의 정상적인 기능 수행을 위한 최소한의 권한만을 사용합니다.

앱 제작자는 저작권이 있는 콘텐츠의 무단 도용, 복제, 배포, 공유를 엄격히 금지하며, 그러한 행위에 대해 어떠한 책임도 지지 않습니다.

사용자는 본 앱을 이용함에 있어 관련 법령 및 콘텐츠 제공자의 서비스 약관을 준수해야 합니다.
앱의 오용으로 인해 발생하는 법적 문제, 손해, 분쟁 등에 대한 책임은 사용자 본인에게 있습니다.`,

    // About Modal
    aboutTitle: 'Dotori Clip Board (도토리 클립보드)',
    aboutVersion: '버전',
    aboutDeveloper: '개발자 : leeshdang@gmail.com',
    aboutDesc: 'Dotori Clip Board (DCB)는 개발자의 생산성을 극대화하기 위해 설계된 스마트 클립보드 매니저입니다. 실시간 클립보드 감시, 코드 자동 감지, 원클릭 JSON/포맷/인코딩/케이스 변환 및 스니펫 보관 기능을 제공합니다.',
    aboutFeature1: '다양한 프로그래밍 언어 및 포맷 (JSON, SQL, Python, TS, JWT, Color 등) 자동 인식',
    aboutFeature2: '원클릭 개발자 변환 도구 (JSON 포맷터, Base64, 케이스 변환, 중복 줄 제거 등)',
    aboutFeature3: '클립보드 즐겨찾기 고정, 태그 및 스니펫 라이브러리 지원',
    aboutFeature4: '개인정보 및 클립 내용 100% 로컬 격리 (서버 전송 일체 없음)',
    aboutCheckTerms: '이용 약관 및 저작권 고지 확인',
    closeModal: '닫기',

    // Snippets Vault
    vaultTitle: '개발자 스니펫 라이브러리',
    vaultAdd: '새 스니펫 등록',
    vaultEmpty: '등록된 스니펫이 없습니다. 자주 쓰는 코드나 명령어를 등록해보세요!',
    vaultInsert: '클립보드로 복사'
  },
  en: {
    appTitle: 'Dotori Clip Board',
    appSubtitle: 'Developer-First Smart Clipboard Manager & Code Transform Toolkit',
    engineActive: 'Monitoring Active',
    enginePaused: 'Monitoring Paused',
    smartphoneView: 'Smartphone View',
    wideView: 'Wide Monitor View',
    quickCapture: 'Capture Clipboard Now',
    manualAdd: 'Add Clip Manually',
    devTools: 'Developer Generators & Tools',

    searchPlaceholder: 'Search clips, tags (#), notes... (Regex supported)',
    filterAll: 'All Clips',
    filterPinned: 'Favorites Vault',
    filterCode: 'Source Code',
    filterJson: 'JSON',
    filterImage: 'Images & Screenshots',
    filterColor: 'Color Codes',
    filterUrl: 'URLs & APIs',
    filterLibrary: 'Snippet Library',

    sortNewest: 'Newest First',
    sortOldest: 'Oldest First',
    sortSize: 'Length (Longest)',
    sortCopies: 'Most Copied',

    selectedCount: ' selected',
    mergeSelected: 'Merge & Copy Selected',
    deleteSelected: 'Delete Selected',
    pinSelected: 'Pin Selected',
    unpinSelected: 'Unpin Selected',
    clearAll: 'Clear All History',
    clearAllConfirm: 'Are you sure you want to delete all clip history? (Pinned clips will be kept)',

    copiedToast: 'Copied to clipboard!',
    copyBtn: 'Copy',
    pinBtn: 'Pin',
    unpinBtn: 'Unpin',
    deleteBtn: 'Delete',
    chars: 'chars',
    lines: 'lines',
    detectedAs: 'Detected Format',
    secretDetected: 'Sensitive Security Key Detected',
    unmaskSecret: 'Reveal Value',
    maskSecret: 'Mask Secret',
    editNote: 'Edit Note',
    notePlaceholder: 'Enter note or description...',
    addTag: '+ Tag',
    tagPlaceholder: 'Enter tag & press Enter',

    detailTitle: 'Clip Inspector & Live Transformer',
    noClipSelected: 'Select a clip from the left pane to view details and use one-click developer transformations.',
    tabPreview: 'Code / Text Preview',
    tabJson: 'JSON Viewer',
    tabJwt: 'JWT Inspector',
    tabColor: 'Color Swatch',
    tabImage: 'Image Viewer',
    tabTransforms: 'Developer Transforms',
    copyToOS: 'Copy to OS Clipboard',
    saveChanges: 'Save Changes',

    transformJsonGroup: 'JSON Formatting & Conversion',
    jsonPrettify2: 'Prettify JSON (2 Spaces)',
    jsonPrettify4: 'Prettify JSON (4 Spaces)',
    jsonMinify: 'Minify JSON',
    jsonToTs: 'Generate TypeScript Interface',
    jsonEscape: 'Escape to JSON String',
    jsonUnescape: 'Unescape JSON String',

    transformEncodingGroup: 'Encoding & Decoding',
    b64Encode: 'Base64 Encode',
    b64Decode: 'Base64 Decode',
    urlEncode: 'URL Encode (URI Component)',
    urlDecode: 'URL Decode',
    htmlEncode: 'HTML Entities Encode',
    htmlDecode: 'HTML Entities Decode',
    jwtDecode: 'Decode JWT Token',

    transformCaseGroup: 'Identifier Case Transforms',
    caseCamel: 'camelCase',
    casePascal: 'PascalCase',
    caseSnake: 'snake_case',
    caseConstant: 'CONSTANT_CASE',
    caseKebab: 'kebab-case',
    caseTitle: 'Title Case',

    transformCleanGroup: 'Code & Text Cleaning',
    cleanTrim: 'Trim Leading/Trailing Whitespace',
    cleanRemoveEmpty: 'Remove Empty Lines',
    cleanDeduplicate: 'Remove Duplicate Lines',
    cleanSortAsc: 'Sort Lines A-Z',
    cleanSortDesc: 'Sort Lines Z-A',
    cleanStripComments: 'Strip Comments (//, /* */, #)',
    cleanQuoteComma: 'Quote & Comma Join (for SQL IN / Arrays)',

    transformGenGroup: 'Generators & Tools',
    genUuid: 'Generate UUID v4',
    genHash: 'Calculate Hashes (MD5 / SHA256)',
    genTimestamp: 'Unix Timestamp ↔ ISO Date',
    genCurlToFetch: 'Convert cURL ➔ JS fetch()',

    menuPortal: 'dotoritools.com',
    menuPet: 'celebmypet.com',
    menuTerms: 'Terms of Service & Copyright Notice',
    menuBug: 'Bug Report (Dotori Flow)',
    menuAbout: 'About (App Info)',
    menuExit: 'Exit Application',
    menuExport: 'Export Data (JSON/MD/TXT)',
    menuImport: 'Import Data (JSON)',
    language: 'Language',

    termsTitle: 'Terms of Service & Copyright Notice',
    termsAgreeBtn: 'Agree and Get Started',
    termsCloseBtn: 'Close',
    termsNoticeText: `[Terms of Service & Copyright Notice]

All Dotori Tools applications do not collect or store any user personal data.
External file exfiltration, usage data collection, backdoors, malware, and codes unrelated to the core functions of the application are strictly excluded. Advertisements, sponsored promotions, bundled software installations, and license violations are completely prohibited.

Network and local storage access during application use are limited strictly to the minimum permissions required for standard functionality.

The developer strictly prohibits unauthorized copying, distribution, or sharing of copyrighted contents and assumes no responsibility for such actions.

Users must comply with relevant laws and terms of service of content providers when using this application.
The user bears full responsibility for any legal issues, damages, or disputes arising from improper use of this application.`,

    aboutTitle: 'Dotori Clip Board (DCB)',
    aboutVersion: 'Version',
    aboutDeveloper: 'Developer : leeshdang@gmail.com',
    aboutDesc: 'Dotori Clip Board (DCB) is a modern developer-first clipboard powerhouse designed for peak programming efficiency. Features real-time clipboard tracking, smart code detection, instant JSON/case/encoding transforms, and snippet storage.',
    aboutFeature1: 'Intelligent auto-detection for JSON, SQL, Python, TypeScript, JWT, Color Hex, and URLs',
    aboutFeature2: 'One-click transformations: JSON formatter, Base64, case converters, line deduplication',
    aboutFeature3: 'Favorites pinning, custom tagging, and reusable snippet vault',
    aboutFeature4: 'Zero external telemetry: 100% local and privacy-respecting',
    aboutCheckTerms: 'View Terms & Copyright Notice',
    closeModal: 'Close',

    vaultTitle: 'Developer Snippet Library',
    vaultAdd: 'New Snippet',
    vaultEmpty: 'No snippets saved yet. Add your favorite templates or commands!',
    vaultInsert: 'Copy to Clipboard'
  },
  ja: {
    appTitle: 'Dotori Clip Board',
    appSubtitle: '開発者向けスマートクリップボードマネージャー＆コード変換ツールキット',
    engineActive: 'クリップボード監視中',
    enginePaused: 'クリップボード監視一時停止',
    smartphoneView: 'スマートフォンビュー',
    wideView: 'ワイドモニタービュー',
    quickCapture: 'クリップボード即時取得',
    manualAdd: '手動でクリップ追加',
    devTools: '開発者向け生成ツール',

    searchPlaceholder: 'クリップ内容、タグ(#)、メモ検索... (正規表現対応)',
    filterAll: 'すべてのクリップ',
    filterPinned: 'お気に入り保管庫',
    filterCode: 'ソースコード',
    filterJson: 'JSON',
    filterImage: '画像 / スクリーンショット',
    filterColor: 'カラーコード',
    filterUrl: 'URL & API',
    filterLibrary: 'スニペットライブラリ',

    sortNewest: '最新順',
    sortOldest: '過去順',
    sortSize: '文字数が多い順',
    sortCopies: 'コピー頻度順',

    selectedCount: '個選択中',
    mergeSelected: '選択項目を結合コピー',
    deleteSelected: '選択削除',
    pinSelected: '選択固定',
    unpinSelected: '選択固定解除',
    clearAll: '履歴を全消去',
    clearAllConfirm: '保存されているクリップ履歴をすべて消去しますか？（固定項目を除く）',

    copiedToast: 'クリップボードにコピーしました！',
    copyBtn: 'コピー',
    pinBtn: 'ピン留め',
    unpinBtn: 'ピン留め解除',
    deleteBtn: '削除',
    chars: '文字',
    lines: '行',
    detectedAs: '検出形式',
    secretDetected: '機密セキュリティキーを検出',
    unmaskSecret: '値を表示',
    maskSecret: 'マスク保護',
    editNote: 'メモ編集',
    notePlaceholder: 'メモまたは説明を入力...',
    addTag: '+ タグ',
    tagPlaceholder: 'タグを入力してEnter',

    detailTitle: 'クリップ詳細＆ライブ変換ツール',
    noClipSelected: '左側のリストからクリップを選択すると、詳細確認やワンクリック開発者変換が利用できます。',
    tabPreview: 'コード/テキストプレビュー',
    tabJson: 'JSONビューア',
    tabJwt: 'JWTインスペクター',
    tabColor: 'カラーパレット',
    tabImage: '画像ビューア',
    tabTransforms: '開発者変換ツール',
    copyToOS: 'OSクリップボードへコピー',
    saveChanges: '変更を保存',

    transformJsonGroup: 'JSONフォーマット＆変換',
    jsonPrettify2: 'JSON整形 (2スペース)',
    jsonPrettify4: 'JSON整形 (4スペース)',
    jsonMinify: 'JSON圧縮 (Minify)',
    jsonToTs: 'TypeScript Interface生成',
    jsonEscape: 'JSONエスケープ文字列化',
    jsonUnescape: 'JSONアンエスケープ復元',

    transformEncodingGroup: 'エンコード＆デコード',
    b64Encode: 'Base64エンコード',
    b64Decode: 'Base64デコード',
    urlEncode: 'URLエンコード (URI Component)',
    urlDecode: 'URLデコード',
    htmlEncode: 'HTMLエンティティ変換',
    htmlDecode: 'HTMLエンティティ復元',
    jwtDecode: 'JWTトークンデコード',

    transformCaseGroup: '命名規則ケース変換',
    caseCamel: 'camelCase',
    casePascal: 'PascalCase',
    caseSnake: 'snake_case',
    caseConstant: 'CONSTANT_CASE',
    caseKebab: 'kebab-case',
    caseTitle: 'Title Case',

    transformCleanGroup: 'コード＆テキスト整形',
    cleanTrim: '前後の空白削除 (Trim)',
    cleanRemoveEmpty: '空行の削除',
    cleanDeduplicate: '重複行の削除',
    cleanSortAsc: '昇順ソート (A-Z)',
    cleanSortDesc: '降順ソート (Z-A)',
    cleanStripComments: 'コメント除去 (//, /* */, #)',
    cleanQuoteComma: '引用符付与＆カンマ連結 (SQL IN / 配列用)',

    transformGenGroup: '生成ツール',
    genUuid: 'UUID v4生成',
    genHash: 'ハッシュ計算 (MD5 / SHA256)',
    genTimestamp: 'Unixタイムスタンプ ↔ 日時',
    genCurlToFetch: 'cURL ➔ JS fetch()変換',

    menuPortal: 'dotoritools.com',
    menuPet: 'celebmypet.com',
    menuTerms: '利用規約および著作権告知',
    menuBug: 'バグ報告 (Dotori Flow)',
    menuAbout: 'About (アプリ情報)',
    menuExit: 'プログラム終了',
    menuExport: 'データ出力 (JSON/MD/TXT)',
    menuImport: 'データ読込 (JSON)',
    language: '言語選択',

    termsTitle: '利用規約および著作権告知',
    termsAgreeBtn: '同意して始める',
    termsCloseBtn: '閉じる',
    termsNoticeText: `[利用規約および著作権告知]

Dotoritoolsのすべてのアプリは、いかなるユーザー個人情報も収集または保存しません。
外部へのファイル流出、利用統計(usage data)の収集、バックドア、マルウェア、ならびにアプリ本来の機能と無関係なコードは一切含まれておらず、広告/スポンサー誘導、他プログラムのインストール誘導、ライセンス侵害などユーザーに不利益を与える要素を完全に排除しています。

アプリ利用の過程で必須となるネットワークおよびストレージへのアクセスは、正常な機能実行のための最小限の権限のみを使用します。

アプリ制作者は、著作権が存在するコンテンツの無断流用、複製、配布、共有を厳格に禁止し、それらの行為に対していかなる責任も負いません。

ユーザーは本アプリを利用するにあたり、関連法令およびコンテンツ提供者の利用規約を遵守しなければなりません。
アプリの誤用によって生じる法的問題、損害、紛争などに関する責任はユーザー本人に帰属します。`,

    aboutTitle: 'Dotori Clip Board (DCB)',
    aboutVersion: 'バージョン',
    aboutDeveloper: '開発者 : leeshdang@gmail.com',
    aboutDesc: 'Dotori Clip Board (DCB)は開発者の生産性を最大化するために設計されたスマートクリップボードマネージャーです。リアルタイム監視、スマートコード検出、ワンクリックJSON/ケース/エンコード変換およびスニペット保管機能を提供します。',
    aboutFeature1: 'JSON、SQL、Python、TypeScript、JWT、カラーコード、URLなどを自動判定',
    aboutFeature2: 'ワンクリック変換（JSON整形、Base64、ケース変換、重複行削除など）',
    aboutFeature3: 'お気に入り固定、タグ付け、カスタムスニペットライブラリ対応',
    aboutFeature4: '外部送信ゼロ：100%ローカル保存でセキュア',
    aboutCheckTerms: '利用規約および著作権告知を確認',
    closeModal: '閉じる',

    vaultTitle: 'スニペットライブラリ',
    vaultAdd: '新規スニペット',
    vaultEmpty: '保存されたスニペットがありません。よく使うコードを登録しましょう！',
    vaultInsert: 'クリップボードにコピー'
  },
  zh: {
    appTitle: 'Dotori Clip Board',
    appSubtitle: '开发者专属智能剪贴板管理器与代码转换工具箱',
    engineActive: '剪贴板监控运行中',
    enginePaused: '剪贴板监控已暂停',
    smartphoneView: '智能手机视图',
    wideView: '宽屏显示视图',
    quickCapture: '立即捕获剪贴板',
    manualAdd: '手动添加记录',
    devTools: '开发者生成工具',

    searchPlaceholder: '搜索剪贴板内容、标签(#)、备注... (支持正则)',
    filterAll: '全部剪贴项',
    filterPinned: '收藏保管库',
    filterCode: '源代码',
    filterJson: 'JSON',
    filterImage: '图片 / 截图',
    filterColor: '颜色代码',
    filterUrl: 'URL & API',
    filterLibrary: '代码片段库',

    sortNewest: '最新优先',
    sortOldest: '最早优先',
    sortSize: '字数最多',
    sortCopies: '复制最频繁',

    selectedCount: ' 项已选择',
    mergeSelected: '合并并复制所选',
    deleteSelected: '删除所选',
    pinSelected: '固定所选',
    unpinSelected: '取消固定所选',
    clearAll: '清空所有历史',
    clearAllConfirm: '确定要清空所有剪贴板记录吗？（固定收藏项将被保留）',

    copiedToast: '已复制到剪贴板！',
    copyBtn: '复制',
    pinBtn: '置顶固定',
    unpinBtn: '取消固定',
    deleteBtn: '删除',
    chars: '字',
    lines: '行',
    detectedAs: '检测格式',
    secretDetected: '检测到敏感安全密钥',
    unmaskSecret: '显示明文',
    maskSecret: '掩码保护',
    editNote: '编辑备注',
    notePlaceholder: '输入备注或描述...',
    addTag: '+ 标签',
    tagPlaceholder: '输入标签后按Enter',

    detailTitle: '剪贴详情与实时转换器',
    noClipSelected: '从左侧列表选择项目即可查看详情并使用一键开发者转换工具。',
    tabPreview: '代码 / 文本预览',
    tabJson: 'JSON 视图',
    tabJwt: 'JWT 分析器',
    tabColor: '颜色调色板',
    tabImage: '图片查看器',
    tabTransforms: '开发者转换工具箱',
    copyToOS: '复制到系统剪贴板',
    saveChanges: '保存更改',

    transformJsonGroup: 'JSON 格式化与转换',
    jsonPrettify2: 'JSON 格式化 (2个空格)',
    jsonPrettify4: 'JSON 格式化 (4个空格)',
    jsonMinify: 'JSON 压缩 (Minify)',
    jsonToTs: '生成 TypeScript Interface',
    jsonEscape: '转义为 JSON 字符串',
    jsonUnescape: '反转义还原 JSON',

    transformEncodingGroup: '编码与解码',
    b64Encode: 'Base64 编码',
    b64Decode: 'Base64 解码',
    urlEncode: 'URL 编码 (URI Component)',
    urlDecode: 'URL 解码',
    htmlEncode: 'HTML 实体编码',
    htmlDecode: 'HTML 实体解码',
    jwtDecode: 'JWT 令牌解码',

    transformCaseGroup: '命名规范大小写转换',
    caseCamel: 'camelCase',
    casePascal: 'PascalCase',
    caseSnake: 'snake_case',
    caseConstant: 'CONSTANT_CASE',
    caseKebab: 'kebab-case',
    caseTitle: 'Title Case',

    transformCleanGroup: '代码与文本清理',
    cleanTrim: '清除首尾空格 (Trim)',
    cleanRemoveEmpty: '删除空行',
    cleanDeduplicate: '删除重复行',
    cleanSortAsc: '正序排序 (A-Z)',
    cleanSortDesc: '倒序排序 (Z-A)',
    cleanStripComments: '清除代码注释 (//, /* */, #)',
    cleanQuoteComma: '添加引号并以逗号拼接 (SQL IN / 数组)',

    transformGenGroup: '生成工具',
    genUuid: '生成 UUID v4',
    genHash: '计算哈希 (MD5 / SHA256)',
    genTimestamp: 'Unix时间戳 ↔ ISO日期',
    genCurlToFetch: 'cURL ➔ JS fetch() 转换',

    menuPortal: 'dotoritools.com',
    menuPet: 'celebmypet.com',
    menuTerms: '服务条款与版权声明',
    menuBug: 'Bug反馈 (Dotori Flow)',
    menuAbout: 'About (应用信息)',
    menuExit: '退出程序',
    menuExport: '导出数据 (JSON/MD/TXT)',
    menuImport: '导入数据 (JSON)',
    language: '语言选择',

    termsTitle: '服务条款与版权声明',
    termsAgreeBtn: '同意并开始使用',
    termsCloseBtn: '关闭',
    termsNoticeText: `[服务条款与版权声明]

Dotoritools的所有应用程序均不收集或存储任何用户个人信息。
绝无文件外泄、使用统计(usage data)收集、后门、恶意代码及与应用程序核心功能无关的代码，完全杜绝广告推广、捆绑安装、侵犯版权等任何损害用户利益的要素。

应用程序使用过程中所必需的网络和存储访问仅使用维持正常功能所需的最小权限。

应用制作者严厉禁止未经授权擅自盗用、复制、分发或分享有版权的内容，对该等行为不承担任何法律责任。

用户在使用本应用时必须遵守相关法律法规及内容提供商的服务条款。
因滥用本应用而引发的法律问题、损失或纠纷等，所有责任均由用户自行承担。`,

    aboutTitle: 'Dotori Clip Board (DCB)',
    aboutVersion: '版本',
    aboutDeveloper: '开发者 : leeshdang@gmail.com',
    aboutDesc: 'Dotori Clip Board (DCB) 是专为提升开发者生产力而设计的智能剪贴板管理工具。具备实时剪贴板监控、智能代码格式识别、一键转换及常用代码片段库等强大功能。',
    aboutFeature1: '智能识别 JSON, SQL, Python, TypeScript, JWT, 颜色代码, URL 等多种格式',
    aboutFeature2: '一键开发者转换：JSON格式化、Base64编解码、大小写转换、去重排序等',
    aboutFeature3: '支持收藏置顶、自定义标签分类和常用代码模板库',
    aboutFeature4: '零数据外部上传：100% 本地运行，严密守护隐私安全',
    aboutCheckTerms: '查看服务条款与版权声明',
    closeModal: '关闭',

    vaultTitle: '开发者代码片段库',
    vaultAdd: '新建代码片段',
    vaultEmpty: '暂无保存的代码片段。快来添加常用代码或命令吧！',
    vaultInsert: '复制到剪贴板'
  }
};

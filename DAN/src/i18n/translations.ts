import { Language } from '../types';

export interface TranslationDict {
  appName: string;
  appSubtitle: string;
  statusReady: string;
  statusBusy: string;
  statusDone: string;
  statusFailed: string;
  saveHwpx: string;
  menuTerms: string;
  menuBug: string;
  menuAbout: string;
  menuExit: string;
  menuTheme: string;
  themeDotori: string;
  themeFreshWhite: string;
  exitConfirm: string;
  confirm: string;
  agreeAndStart: string;
  termsTitle: string;
  developer: string;
  aboutDesc: string;
  engineNote: string;
  newDoc: string;
  openFile: string;
  exportMenu: string;
  exportHwpx: string;
  exportHtml: string;
  exportMd: string;
  exportTxt: string;
  printPdf: string;
  undo: string;
  redo: string;
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  textColor: string;
  highlightColor: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  alignJustify: string;
  bulletList: string;
  orderedList: string;
  insertTable: string;
  insertImage: string;
  addRow: string;
  addCol: string;
  delRow: string;
  rowsLabel: string;
  colsLabel: string;
  insertAction: string;
  inspector: string;
  loadSample: string;
  docTitlePlaceholder: string;
  hwpNoticeBanner: string;
  dropHintTitle: string;
  dropHintSub: string;
  statChars: string;
  statWords: string;
  statParagraphs: string;
  statTables: string;
  statImages: string;
  sourceFormatLabel: string;
  pageSizeLabel: string;
  warningsLabel: string;
  noWarnings: string;
  toastSavedHwpx: string;
  toastOpened: string;
  toastNewDoc: string;
  toastExported: string;
  toastError: string;
  phoneViewToggle: string;
  wideViewToggle: string;
  newTabTooltip: string;
  closeTabTooltip: string;
  unsavedTitle: string;
  unsavedMessage: string;
  saveAndClose: string;
  discardChanges: string;
  cancel: string;
  untitledDoc: string;
}

export const translations: Record<Language, TranslationDict> = {
  ko: {
    appName: 'Dotori All Note',
    appSubtitle: '클린룸 순수 엔진 기반 HWPX · HWP · Markdown 통합 문서 편집기',
    statusReady: '편집 준비 완료',
    statusBusy: '문서 처리 중...',
    statusDone: '작업 완료',
    statusFailed: '오류 발생',
    saveHwpx: 'HWPX 저장',
    menuTerms: '이용 약관 및 저작권 고지',
    menuBug: '버그 리포팅',
    menuAbout: 'About (앱 정보)',
    menuExit: '프로그램 닫기',
    menuTheme: '테마 선택',
    themeDotori: '도토리',
    themeFreshWhite: 'Fresh white',
    exitConfirm: 'Dotori All Note를 종료하시겠습니까? 저장하지 않은 변경 사항은 사라질 수 있습니다.',
    confirm: '확인',
    agreeAndStart: '동의하고 시작하기',
    termsTitle: '이용 약관 및 저작권 고지',
    developer: '개발자 : leeshdang@gmail.com',
    aboutDesc:
      'Dotori All Note(DAN)는 외부 HWP 전용 오픈소스 의존성 없이 순수 TypeScript로 직접 구현한 클린룸 문서 엔진을 탑재했습니다. HWPX(KS X 6101), HWP 5.0, Markdown, HTML 문서를 로컬 환경에서 안전하게 읽고 편집할 수 있습니다.',
    engineNote: '100% 로컬 오프라인 처리 · 외부 서버 전송 없음 · AGPL/GPL 무함유',
    newDoc: '새 문서',
    openFile: '열기',
    exportMenu: '저장',
    exportHwpx: 'HWPX 문서 (.hwpx)',
    exportHtml: 'HTML 문서 (.html)',
    exportMd: 'Markdown (.md)',
    exportTxt: '텍스트 (.txt)',
    printPdf: '인쇄 / PDF 저장',
    undo: '실행 취소',
    redo: '다시 실행',
    bold: '굵게',
    italic: '기울임',
    underline: '밑줄',
    strike: '취소선',
    textColor: '글자 색',
    highlightColor: '배경 강조색',
    alignLeft: '왼쪽 정렬',
    alignCenter: '가운데 정렬',
    alignRight: '오른쪽 정렬',
    alignJustify: '양쪽 정렬',
    bulletList: '글머리 기호',
    orderedList: '번호 매기기',
    insertTable: '표 삽입',
    insertImage: '이미지 삽입',
    addRow: '행 추가',
    addCol: '열 추가',
    delRow: '행 삭제',
    rowsLabel: '행',
    colsLabel: '열',
    insertAction: '삽입',
    inspector: '문서 정보',
    loadSample: '샘플 공문서 불러오기',
    docTitlePlaceholder: '문서 제목을 입력하세요',
    hwpNoticeBanner:
      '구버전 .hwp 바이너리 문서를 불러왔습니다. 편집 후 저장 시 표준 개방형 포맷인 .hwpx (또는 HTML/MD/PDF)로 안전하게 저장됩니다.',
    dropHintTitle: '문서 파일을 여기에 놓으세요',
    dropHintSub: '.hwpx, .hwp, .md, .txt, .html 지원 (100% 로컬 처리)',
    statChars: '글자 수',
    statWords: '단어 수',
    statParagraphs: '문단',
    statTables: '표',
    statImages: '이미지',
    sourceFormatLabel: '원본 형식',
    pageSizeLabel: '용지 / 여백',
    warningsLabel: '알림 / 주의사항',
    noWarnings: '특이사항 없음',
    toastSavedHwpx: '표준 HWPX 파일로 저장되었습니다.',
    toastOpened: '문서를 성공적으로 불러왔습니다.',
    toastNewDoc: '새 빈 문서를 생성했습니다.',
    toastExported: '파일이 저장되었습니다.',
    toastError: '문서 처리 중 오류가 발생했습니다.',
    phoneViewToggle: '스마트폰 뷰 전환',
    wideViewToggle: '와이드 뷰 전환',
    newTabTooltip: '새 문서 탭 추가',
    closeTabTooltip: '탭 닫기',
    unsavedTitle: '저장하지 않은 변경 사항',
    unsavedMessage: '문서에 저장하지 않은 변경 사항이 있습니다. 닫기 전에 저장하시겠습니까?',
    saveAndClose: '저장 후 닫기',
    discardChanges: '저장 안 함',
    cancel: '취소',
    untitledDoc: '제목 없는 문서',
  },
  en: {
    appName: 'Dotori All Note',
    appSubtitle: 'Clean-Room Pure Engine Editor for HWPX · HWP · Markdown',
    statusReady: 'Ready',
    statusBusy: 'Processing...',
    statusDone: 'Completed',
    statusFailed: 'Error',
    saveHwpx: 'Save HWPX',
    menuTerms: 'Terms & Copyright Notice',
    menuBug: 'Report a Bug',
    menuAbout: 'About',
    menuExit: 'Exit App',
    menuTheme: 'Theme',
    themeDotori: 'Dotori',
    themeFreshWhite: 'Fresh white',
    exitConfirm: 'Close Dotori All Note? Unsaved changes may be lost.',
    confirm: 'OK',
    agreeAndStart: 'Agree & Start',
    termsTitle: 'Terms of Service & Copyright Notice',
    developer: 'Developer : leeshdang@gmail.com',
    aboutDesc:
      'Dotori All Note (DAN) is powered by a 100% clean-room pure TypeScript document engine with zero third-party HWP dependencies. Read and edit HWPX (KS X 6101), HWP 5.0, Markdown, and HTML locally.',
    engineNote: '100% Local Offline Processing · Zero Telemetry · No AGPL/GPL',
    newDoc: 'New',
    openFile: 'Open',
    exportMenu: 'Save',
    exportHwpx: 'HWPX Document (.hwpx)',
    exportHtml: 'HTML Document (.html)',
    exportMd: 'Markdown (.md)',
    exportTxt: 'Plain Text (.txt)',
    printPdf: 'Print / Save PDF',
    undo: 'Undo',
    redo: 'Redo',
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    strike: 'Strikethrough',
    textColor: 'Text Color',
    highlightColor: 'Highlight',
    alignLeft: 'Align Left',
    alignCenter: 'Align Center',
    alignRight: 'Align Right',
    alignJustify: 'Justify',
    bulletList: 'Bullet List',
    orderedList: 'Numbered List',
    insertTable: 'Insert Table',
    insertImage: 'Insert Image',
    addRow: '+Row',
    addCol: '+Col',
    delRow: '-Row',
    rowsLabel: 'Rows',
    colsLabel: 'Cols',
    insertAction: 'Insert',
    inspector: 'Inspector',
    loadSample: 'Load Sample Document',
    docTitlePlaceholder: 'Enter document title',
    hwpNoticeBanner:
      'Legacy .hwp binary document loaded. Edited documents will be saved as open-standard .hwpx (or HTML/MD/PDF).',
    dropHintTitle: 'Drop document file here',
    dropHintSub: 'Supports .hwpx, .hwp, .md, .txt, .html (100% Local)',
    statChars: 'Chars',
    statWords: 'Words',
    statParagraphs: 'Paragraphs',
    statTables: 'Tables',
    statImages: 'Images',
    sourceFormatLabel: 'Source Format',
    pageSizeLabel: 'Page / Margins',
    warningsLabel: 'Notices',
    noWarnings: 'No warnings',
    toastSavedHwpx: 'Saved as standard .hwpx document.',
    toastOpened: 'Document opened successfully.',
    toastNewDoc: 'Created a new blank document.',
    toastExported: 'File saved successfully.',
    toastError: 'Failed to process document.',
    phoneViewToggle: 'Switch to Phone View',
    wideViewToggle: 'Switch to Wide View',
    newTabTooltip: 'New Document Tab',
    closeTabTooltip: 'Close Tab',
    unsavedTitle: 'Unsaved Changes',
    unsavedMessage: 'has unsaved changes. Would you like to save before closing?',
    saveAndClose: 'Save & Close',
    discardChanges: "Don't Save",
    cancel: 'Cancel',
    untitledDoc: 'Untitled Document',
  },
  ja: {
    appName: 'Dotori All Note',
    appSubtitle: 'クリーンルーム独自エンジン搭載 HWPX · HWP · Markdown エディタ',
    statusReady: '準備完了',
    statusBusy: '処理中...',
    statusDone: '完了',
    statusFailed: 'エラー',
    saveHwpx: 'HWPX 保存',
    menuTerms: '利用規約・著作権表示',
    menuBug: 'バグ報告',
    menuAbout: 'About (アプリ情報)',
    menuExit: '終了',
    menuTheme: 'テーマ選択',
    themeDotori: 'Dotori',
    themeFreshWhite: 'Fresh white',
    exitConfirm: 'Dotori All Note を終了しますか？未保存の変更は失われる可能性があります。',
    confirm: '確認',
    agreeAndStart: '同意して開始',
    termsTitle: '利用規約・著作権表示',
    developer: '開発者 : leeshdang@gmail.com',
    aboutDesc:
      'Dotori All Note (DAN) は外部HWPライブラリを使用せず、純粋なTypeScriptで実装されたクリーンルーム文書エンジンを搭載しています。HWPX、HWP 5.0、Markdown、HTMLをローカルで安全に編集できます。',
    engineNote: '100% ローカル処理 · 外部送信なし · AGPL/GPL 非含有',
    newDoc: '新規',
    openFile: '開く',
    exportMenu: '保存',
    exportHwpx: 'HWPX 文書 (.hwpx)',
    exportHtml: 'HTML文書 (.html)',
    exportMd: 'Markdown (.md)',
    exportTxt: 'テキスト (.txt)',
    printPdf: '印刷 / PDF保存',
    undo: '元に戻す',
    redo: 'やり直し',
    bold: '太字',
    italic: '斜体',
    underline: '下線',
    strike: '取り消し線',
    textColor: '文字色',
    highlightColor: '蛍光ペン',
    alignLeft: '左揃え',
    alignCenter: '中央揃え',
    alignRight: '右揃え',
    alignJustify: '両端揃え',
    bulletList: '箇条書き',
    orderedList: '段落番号',
    insertTable: '表を挿入',
    insertImage: '画像を挿入',
    addRow: '行追加',
    addCol: '列追加',
    delRow: '行削除',
    rowsLabel: '行',
    colsLabel: '列',
    insertAction: '挿入',
    inspector: '文書情報',
    loadSample: 'サンプル文書を開く',
    docTitlePlaceholder: '文書タイトルを入力',
    hwpNoticeBanner:
      '旧形式 .hwp バイナリ文書を読み込みました。編集後は標準形式 .hwpx（または HTML/MD/PDF）として保存されます。',
    dropHintTitle: 'ここに文書ファイルをドロップ',
    dropHintSub: '.hwpx, .hwp, .md, .txt, .html 対応 (ローカル処理)',
    statChars: '文字数',
    statWords: '単語数',
    statParagraphs: '段落',
    statTables: '表',
    statImages: '画像',
    sourceFormatLabel: '元形式',
    pageSizeLabel: '用紙 / 余白',
    warningsLabel: '通知',
    noWarnings: '問題なし',
    toastSavedHwpx: '標準 HWPX ファイルとして保存しました。',
    toastOpened: '文書を読み込みました。',
    toastNewDoc: '新しい白紙文書を作成しました。',
    toastExported: 'ファイルを保存しました。',
    toastError: '文書の処理中にエラーが発生しました。',
    phoneViewToggle: 'スマホビュー切替',
    wideViewToggle: 'ワイドビュー切替',
    newTabTooltip: '新しい文書タブ',
    closeTabTooltip: 'タブを閉じる',
    unsavedTitle: '未保存の変更',
    unsavedMessage: 'に未保存の変更があります。閉じる前に保存しますか？',
    saveAndClose: '保存して閉じる',
    discardChanges: '保存しない',
    cancel: 'キャンセル',
    untitledDoc: '無題の文書',
  },
  zh: {
    appName: 'Dotori All Note',
    appSubtitle: '纯自研引擎 HWPX · HWP · Markdown 综合文档编辑器',
    statusReady: '就绪',
    statusBusy: '处理中...',
    statusDone: '已完成',
    statusFailed: '发生错误',
    saveHwpx: '保存 HWPX',
    menuTerms: '使用条款与版权声明',
    menuBug: '反馈错误',
    menuAbout: '关于应用',
    menuExit: '退出程序',
    menuTheme: '主题选择',
    themeDotori: 'Dotori',
    themeFreshWhite: 'Fresh white',
    exitConfirm: '确定要关闭 Dotori All Note 吗？未保存的更改可能会丢失。',
    confirm: '确认',
    agreeAndStart: '同意并开始',
    termsTitle: '使用条款与版权声明',
    developer: '开发者 : leeshdang@gmail.com',
    aboutDesc:
      'Dotori All Note (DAN) 采用零外部 HWP 依赖的纯 TypeScript 自研文档引擎，可在本地安全地打开并编辑 HWPX (KS X 6101)、HWP 5.0、Markdown 和 HTML 文档。',
    engineNote: '100% 本地离线处理 · 无数据上传 · 无 AGPL/GPL 传染风险',
    newDoc: '新建',
    openFile: '打开',
    exportMenu: '保存',
    exportHwpx: 'HWPX 文档 (.hwpx)',
    exportHtml: 'HTML 文档 (.html)',
    exportMd: 'Markdown (.md)',
    exportTxt: '纯文本 (.txt)',
    printPdf: '打印 / 导出 PDF',
    undo: '撤销',
    redo: '重做',
    bold: '加粗',
    italic: '斜体',
    underline: '下划线',
    strike: '删除线',
    textColor: '字体颜色',
    highlightColor: '突出显示',
    alignLeft: '左对齐',
    alignCenter: '居中对齐',
    alignRight: '右对齐',
    alignJustify: '两端对齐',
    bulletList: '项目符号',
    orderedList: '编号列表',
    insertTable: '插入表格',
    insertImage: '插入图片',
    addRow: '+行',
    addCol: '+列',
    delRow: '-行',
    rowsLabel: '行',
    colsLabel: '列',
    insertAction: '插入',
    inspector: '文档信息',
    loadSample: '加载示例文档',
    docTitlePlaceholder: '请输入文档标题',
    hwpNoticeBanner:
      '已加载旧版 .hwp 二进制文档。编辑后将保存为标准开放格式 .hwpx（或 HTML/MD/PDF）。',
    dropHintTitle: '将文档文件拖放到此处',
    dropHintSub: '支持 .hwpx, .hwp, .md, .txt, .html（100% 本地处理）',
    statChars: '字符数',
    statWords: '词数',
    statParagraphs: '段落',
    statTables: '表格',
    statImages: '图片',
    sourceFormatLabel: '源格式',
    pageSizeLabel: '纸张 / 页边距',
    warningsLabel: '提示信息',
    noWarnings: '无异常',
    toastSavedHwpx: '已保存为标准 HWPX 文档。',
    toastOpened: '文档打开成功。',
    toastNewDoc: '已创建空白文档。',
    toastExported: '文件已保存。',
    toastError: '处理文档时出错。',
    phoneViewToggle: '切换手机视图',
    wideViewToggle: '切换宽屏视图',
    newTabTooltip: '新建文档标签页',
    closeTabTooltip: '关闭标签页',
    unsavedTitle: '未保存的更改',
    unsavedMessage: '有未保存的更改。关闭前是否保存？',
    saveAndClose: '保存并关闭',
    discardChanges: '不保存',
    cancel: '取消',
    untitledDoc: '无标题文档',
  },
};

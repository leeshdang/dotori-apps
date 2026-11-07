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
  appTitle: string;
  appSubtitle: string;
  language: string;
  selectLanguage: string;
  phoneMode: string;
  studioView: string;
  exportVideo: string;
  quickRecord: string;
  loadDemo: string;
  menu: string;
  about: string;
  terms: string;
}

export const translations: Record<Language, Translations> = {
  ko: {
    appTitle: '도토리 비디오 에디터',
    appSubtitle: '숏폼 특화 비디오 편집 & 크리에이터 스튜디오',
    language: '언어 변경 (Language)',
    selectLanguage: '언어 선택',
    phoneMode: '폰 모드 ON',
    studioView: '스튜디오 뷰',
    exportVideo: '영상 내보내기',
    quickRecord: '빠른 녹화',
    loadDemo: '데모 영상 불러오기',
    menu: '메뉴',
    about: 'About (도토리 비디오 에디터)',
    terms: '이용 약관 및 저작권 고지',
  },
  en: {
    appTitle: 'Dotori Video Editor',
    appSubtitle: 'Short-form specialized video editor & creator studio',
    language: 'Change Language',
    selectLanguage: 'Select Language',
    phoneMode: 'Phone Mode ON',
    studioView: 'Studio View',
    exportVideo: 'Export Video',
    quickRecord: 'Quick Record',
    loadDemo: 'Load Demo Video',
    menu: 'Menu',
    about: 'About (Dotori Video Editor)',
    terms: 'Terms of Use & Copyright Notice',
  },
  ja: {
    appTitle: 'ドングリ ビデオエディター',
    appSubtitle: 'ショート動画特化型ビデオ編集＆クリエイタースタジオ',
    language: '言語切替 (Language)',
    selectLanguage: '言語を選択',
    phoneMode: 'スマホ表示 ON',
    studioView: 'スタジオ表示',
    exportVideo: '動画出力',
    quickRecord: 'クイック録画',
    loadDemo: 'デモ動画読込',
    menu: 'メニュー',
    about: 'About (ドングリ ビデオエディター)',
    terms: '利用規約と著作権情報',
  },
  zh: {
    appTitle: '橡果 视频剪辑器',
    appSubtitle: '专为短视频优化的视频编辑与创作者工作室',
    language: '切换语言 (Language)',
    selectLanguage: '选择语言',
    phoneMode: '手机模式 ON',
    studioView: '工作台视图',
    exportVideo: '导出视频',
    quickRecord: '快捷录制',
    loadDemo: '加载演示视频',
    menu: '菜单',
    about: '关于 (橡果视频剪辑器)',
    terms: '使用条款与版权声明',
  },
};

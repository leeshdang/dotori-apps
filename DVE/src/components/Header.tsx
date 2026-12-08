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

import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  Smartphone,
  Monitor,
  Download,
  FolderOpen,
  Sparkles,
  ChevronRight,
  Info,
  ExternalLink,
  Film,
  RotateCcw,
  Video,
  Scale,
  Palette,
  Moon,
  Sun
} from 'lucide-react';
import { DVEProjectData } from '../types';

import { Language, translations } from '../i18n/translations';
interface HeaderProps {
  lang: Language;
  onSelectLanguage: (lang: Language) => void;
  isPhoneFrame: boolean;
  setIsPhoneFrame: (val: boolean) => void;
  onOpenExport: () => void;
  onOpenQuickRecord: () => void;
  onLoadDemo: () => void;
  onUploadVideo: (file: File) => void;
  onExportProjectJson: () => void;
  onImportProjectJson: (data: DVEProjectData) => void;
  onResetProject: () => void;
  onOpenTermsNotice: () => void;
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
}

declare const __APP_VERSION__: string;

export const Header: React.FC<HeaderProps> = ({
  lang,
  onSelectLanguage,
  isPhoneFrame,
  setIsPhoneFrame,
  onOpenExport,
  onOpenQuickRecord,
  onLoadDemo,
  onUploadVideo,
  onExportProjectJson,
  onImportProjectJson,
  onResetProject,
  onOpenTermsNotice,
  theme = 'dotori',
  onSelectTheme,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<'dotori' | 'tools' | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const t = translations[lang] || translations.ko;
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement | null>(null);
  const LANGUAGES: { code: Language; label: string; flag: string; nativeName: string }[] = [
    { code: 'ko', label: '한국어', flag: '🇰🇷', nativeName: '한국어' },
    { code: 'en', label: 'English', flag: '🇺🇸', nativeName: 'English' },
    { code: 'ja', label: '日本語', flag: '🇯🇵', nativeName: '日本語' },
    { code: 'zh', label: '中文', flag: '🇨🇳', nativeName: '简体中文' },
  ];
  const currentLangObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);

  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DVE-DEV_BUILD';

  // Close dropdown menu on click outside
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setOpenSubMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);
  useEffect(() => {
    const handleLangOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleLangOutside);
    return () => document.removeEventListener('mousedown', handleLangOutside);
  }, [menuOpen]);

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        onImportProjectJson(json);
      } catch (err) {
        alert('올바른 DVE 프로젝트 파일이 아닙니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <>
      <header className="relative z-30 flex items-center justify-between px-3 py-2.5 sm:px-6 sm:py-3.5 border-b border-white/10 bg-black/40 backdrop-blur-xl">
        {/* Left: Hamburger menu + Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => {
                setMenuOpen(!menuOpen);
                setOpenSubMenu(null);
              }}
              className="p-2 bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-xl transition text-white flex items-center justify-center cursor-pointer shadow-sm hover:border-white/20"
              aria-label="메뉴 열기"
            >
              {menuOpen ? <X className="w-5 h-5 text-pink-400" /> : <Menu className="w-5 h-5 text-gray-200" />}
            </button>

            {/* Dropdown Menu matching Dotori Tools family */}
            {menuOpen && (
              <div className="absolute left-0 mt-2.5 w-64 z-50 bg-[#12131d]/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden text-sm animate-in fade-in zoom-in-95 duration-150">
                {/* 1. Dotoritools.com */}
                <div className="border-b border-white/10">
                  <button
                    onClick={() => setOpenSubMenu(openSubMenu === 'dotori' ? null : 'dotori')}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/10 text-left transition font-medium text-gray-100"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                      <span>Dotoritools.com</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${openSubMenu === 'dotori' ? 'rotate-90' : ''}`} />
                  </button>

                  {openSubMenu === 'dotori' && (
                    <div className="bg-black/30 px-2 py-1.5 space-y-1">
                      <a
                        href="https://dotoritools.com"
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-indigo-300 hover:bg-white/10 transition"
                      >
                        <span>Dotori Tools 공식 포털</span>
                        <ExternalLink className="w-3.5 h-3.5 ml-auto text-gray-400" />
                      </a>
              <a
                href="https://celebmypet.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-pink-300 hover:text-white hover:bg-pink-500/10 transition"
              >
                <span>셀럽마이펫 (celebmypet.com)</span>
              </a>
                    </div>
                  )}
                </div>

                {/* 2. Dotori Family Apps */}
                <div className="border-b border-white/10">
                  <button
                    onClick={() => setOpenSubMenu(openSubMenu === 'tools' ? null : 'tools')}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/10 text-left transition font-medium text-gray-100"
                  >
                    <div className="flex items-center gap-2.5">
                      <Film className="w-4 h-4 text-pink-400" />
                      <span>Dotori Family Apps</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${openSubMenu === 'tools' ? 'rotate-90' : ''}`} />
                  </button>

                  {openSubMenu === 'tools' && (
                    <div className="bg-black/30 px-2 py-1.5 space-y-1 text-xs">
                      <div className="px-3 py-1.5 rounded-lg text-pink-400 font-semibold bg-pink-500/10 flex items-center justify-between">
                        <span>🎬 Dotori Video Editor (DVE)</span>
                        <span className="text-[10px] bg-pink-500/20 px-1.5 py-0.5 rounded">현재 앱</span>
                      </div>
                      <div className="px-3 py-1.5 rounded-lg text-gray-300 hover:bg-white/5 transition flex items-center justify-between">
                        <span>⚡ Dotori 4k Downloader (D4kD)</span>
                      </div>
                      <div className="px-3 py-1.5 rounded-lg text-gray-300 hover:bg-white/5 transition flex items-center justify-between">
                        <span>📱 Dotori QR Maker (DQM)</span>
                      </div>
                    </div>
                  )}
                </div>

                
                {/* 3. 테마 선택 (도토리 테마 vs Fresh white) */}
                <div className="border-b border-white/10 px-4 py-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-300 mb-2">
                    <span className="flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-pink-400" />
                      테마 선택
                    </span>
                    <span className="text-[10px] text-pink-400 font-normal">
                      {theme === 'fresh-white' ? 'Fresh white' : '도토리 테마'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/5">
                    <button
                      onClick={() => onSelectTheme?.('dotori')}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                        theme === 'dotori'
                          ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm font-bold'
                          : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                      }`}
                    >
                      <Moon className="w-3 h-3 text-amber-300" />
                      <span>도토리</span>
                    </button>
                    <button
                      onClick={() => onSelectTheme?.('fresh-white')}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                        theme === 'fresh-white'
                          ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-sm font-bold'
                          : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                      }`}
                    >
                      <Sun className="w-3 h-3 text-yellow-300" />
                      <span>Fresh white</span>
                    </button>
                  </div>
                </div>

                {/* 4. Project Actions */}
                <div className="p-2 border-b border-white/10 space-y-1 text-xs">
                  <button
                    onClick={() => {
                      videoFileInputRef.current?.click();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-white/10 rounded-xl transition text-pink-300 font-semibold"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-pink-400" />
                    <span>동영상 파일 열기 (.mp4, .mov 등)</span>
                  </button>
                  <button
                    onClick={() => {
                      onExportProjectJson();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-white/10 rounded-xl transition text-gray-200"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    <span>프로젝트 백업 (.dve 저장)</span>
                  </button>
                  <button
                    onClick={() => {
                      fileInputRef.current?.click();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-white/10 rounded-xl transition text-gray-200"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
                    <span>프로젝트 불러오기 (.dve)</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('프로젝트를 초기화하시겠습니까?')) {
                        onResetProject();
                      }
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-rose-500/20 rounded-xl transition text-rose-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
                    <span>새 프로젝트로 초기화</span>
                  </button>
                </div>

                {/* 4. About Modal Trigger */}
                <button
                  onClick={() => {
                    setShowAbout(true);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-white/10 text-left transition font-medium text-gray-300"
                >
                  <Info className="w-4 h-4 text-sky-400" />
                  <span>DVE 정보 & 라이선스</span>
                </button>

                {/* 5. Terms & Copyright Notice Trigger */}
                <button
                  onClick={() => {
                    onOpenTermsNotice();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-amber-500/10 text-left transition font-medium text-amber-300 border-t border-white/10"
                >
                  <Scale className="w-4 h-4 text-amber-400" />
                  <span>이용 약관 및 저작권 고지</span>
                </button>
              </div>
            )}
          </div>

          {/* Brand Logo & Title */}
          <div className="flex items-center gap-2.5">
            {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
              <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-indigo-500 shadow-lg shadow-pink-500/25 p-0.5">
                <div className="w-full h-full bg-[#0a0a0f] rounded-[10px] flex items-center justify-center p-1">
                  <img src="./icon.png" alt="Dotori" className="w-full h-full object-contain" />
                </div>
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
                  <span className="font-black text-sm sm:text-base tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-indigo-300 to-sky-300">
                    Dotori Video Editor
                  </span>
                )}
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                  DVE
                </span>
              </div>
              <p className="text-[11px] text-gray-400 hidden sm:block">
                TikTok · Reels · Shorts 숏폼 비디오 크리에이터
              </p>
            </div>
          </div>
        </div>

        {/* Center / Right Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Prominent Video Open Button */}
          <button
            onClick={() => videoFileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-pink-500/25 to-indigo-500/25 hover:from-pink-500/35 hover:to-indigo-500/35 border border-pink-500/40 hover:border-pink-500/70 text-white text-xs font-bold rounded-xl transition cursor-pointer active:scale-95 shadow-sm"
            title="내 컴퓨터에서 비디오 파일(.mp4, .mov, .webm 등) 불러오기"
          >
            <FolderOpen className="w-3.5 h-3.5 text-pink-400" />
            <span>비디오 불러오기</span>
          </button>

          {/* Quick Record Camera Button */}
          <button
            onClick={onOpenQuickRecord}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 hover:border-rose-500/50 text-rose-300 text-xs font-semibold rounded-xl transition cursor-pointer active:scale-95"
            title="스마트폰/웹캠 즉석 촬영"
          >
            <Video className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">즉석 촬영</span>
          </button>

          {/* Demo Video Generator Button */}
          <button
            onClick={onLoadDemo}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-300 text-xs font-medium rounded-xl transition cursor-pointer active:scale-95"
            title="즉석 테스트용 데모 영상 생성"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">데모 샘플</span>
          </button>

          {/* Language Selector (ko, en, ja, zh) */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-xs text-gray-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
              title={t.language}
            >
              <span className="text-sm leading-none">{currentLangObj.flag}</span>
              <span className="font-semibold uppercase text-[11px] hidden sm:inline">{currentLangObj.code}</span>
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-32 z-50 bg-[#12131d]/95 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl py-1 text-xs divide-y divide-white/5">
                <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  {t.selectLanguage}
                </div>
                <div className="py-1">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      onClick={() => {
                        onSelectLanguage(item.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-left hover:bg-pink-500/15 transition cursor-pointer ${lang === item.code ? "text-pink-400 font-bold bg-pink-500/10" : "text-gray-300"}`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="text-sm">{item.flag}</span>
                        <span>{item.nativeName}</span>
                      </span>
                      {lang === item.code && <span className="text-pink-400 text-[10px]">●</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Phone Frame Toggle (Dotori Tools Signature) */}
          <button
            onClick={() => setIsPhoneFrame(!isPhoneFrame)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer active:scale-95 ${
              isPhoneFrame
                ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-300 shadow-md shadow-indigo-500/20'
                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
            }`}
            title={isPhoneFrame ? '데스크톱 스튜디오 뷰로 전환' : '모바일 폰 프레임 뷰로 전환'}
          >
            {isPhoneFrame ? (
              <>
                <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden md:inline">폰 모드 ON</span>
              </>
            ) : (
              <>
                <Monitor className="w-3.5 h-3.5 text-gray-400" />
                <span className="hidden md:inline">스튜디오 뷰</span>
              </>
            )}
          </button>

          {/* Export Video Button */}
          <button
            onClick={onOpenExport}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-pink-500/30 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>내보내기</span>
          </button>
        </div>

        {/* Hidden File Input for video upload */}
        <input
          ref={videoFileInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onUploadVideo(file);
              e.target.value = '';
            }
          }}
          className="hidden"
        />

        {/* Hidden File Input for .dve project import */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.dve"
          onChange={handleJsonUpload}
          className="hidden"
        />
      </header>

      {/* About Modal */}
      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-[#141420] border border-white/15 rounded-3xl p-6 shadow-2xl text-gray-200">
            <button
              onClick={() => setShowAbout(false)}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white rounded-xl bg-white/5 hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-600 p-0.5 flex items-center justify-center shadow-lg">
                <div className="w-full h-full bg-[#0a0a0f] rounded-[14px] flex items-center justify-center p-1.5">
                  <img src="./icon.png" alt="Dotori" className="w-full h-full object-contain" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Dotori Video Editor</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs px-2 py-0.5 rounded-md bg-pink-500/20 text-pink-400 font-mono font-bold">
                    {appVersion}
                  </span>
                  <span className="text-xs text-gray-400">Dotori Tools Family</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs text-gray-300 leading-relaxed border-t border-b border-white/10 py-4 my-4">
              <p>
                <strong>DVE</strong>는 TikTok, Instagram Reels, YouTube Shorts 등 짧은 영상 콘텐츠를 누구나 쉽고 빠르게 감각적으로 편집할 수 있는 숏폼 특화 비디오 에디터입니다.
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                <li>슬로모션/타임랩스 속도 조절 & 화면 비율 프리셋</li>
                <li>LUT 필터, 글리치, 레트로 VHS, 크로마키(그린스크린)</li>
                <li>AI 음성 인식(STT) 자동 자막 & 동적 애니메이션 자막</li>
                <li>BGM 라이브러리, 마이크 보이스오버 더빙 녹음</li>
                <li>모바일 폰 프레임뷰 & 클라우드/PC 연동 (.dve 프로젝트 백업)</li>
              </ul>
            </div>

            <div className="flex items-center justify-between text-[11px] text-gray-400">
              <button
                onClick={() => {
                  setShowAbout(false);
                  onOpenTermsNotice();
                }}
                className="text-amber-400 hover:text-amber-300 underline font-medium cursor-pointer"
              >
                이용 약관 및 저작권 고지 확인
              </button>
              <button
                onClick={() => setShowAbout(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

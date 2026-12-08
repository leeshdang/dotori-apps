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
  Globe,
  Info,
  ExternalLink,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Video,
  Download,
  QrCode,
  Film,
  Bug,
  Power,
  Smartphone,
  Monitor,
  Languages,
  Palette,
  Moon,
  Sun
} from 'lucide-react';
import { Language, translations } from '../i18n/translations';

interface HeaderProps {
  onOpenAbout: () => void;
  onOpenLegal: () => void;
  recordedCount: number;
  isMobileView?: boolean;
  onToggleMobileView?: () => void;
  currentLang?: Language;
  onSelectLang?: (lang: Language) => void;
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
}

declare const __APP_VERSION__: string;

export const Header: React.FC<HeaderProps> = ({
  onOpenAbout,
  onOpenLegal,
  recordedCount,
  isMobileView = false,
  onToggleMobileView,
  currentLang = 'ko',
  onSelectLang,
  theme = 'fresh-white',
  onSelectTheme,
}) => {
  const isLight = theme === 'fresh-white';
  const [menuOpen, setMenuOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<'dotori' | 'celeb' | 'family' | null>(null);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);

  const t = translations[currentLang] || translations.ko;
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DSR-20261022_2000';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setOpenSubMenu(null);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCloseProgram = () => {
    if (confirm('프로그램을 종료하시겠습니까?')) {
      window.close();
    }
  };

  return (
    <header
      className={`relative z-30 flex items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5 border-b backdrop-blur-xl transition-colors ${
        isLight
          ? 'border-slate-200/80 bg-white/95 text-slate-900'
          : 'border-white/10 bg-black/50 text-white'
      }`}
    >
      {/* Left: Burger menu + Brand logo */}
      <div className="flex items-center gap-3">
        {/* Hamburger menu */}
        <div className="relative" ref={menuRef}>
          <button
            id="main-menu-btn"
            onClick={() => {
              setMenuOpen(!menuOpen);
              setOpenSubMenu(null);
            }}
            className={`p-2.5 active:scale-95 border rounded-2xl transition-all flex items-center justify-center cursor-pointer shadow-sm ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-white hover:border-white/20'
            }`}
            aria-label="메뉴 열기"
          >
            {menuOpen ? (
              <X className="w-5 h-5 text-pink-500" />
            ) : (
              <Menu className={`w-5 h-5 ${isLight ? 'text-slate-700' : 'text-gray-200'}`} />
            )}
          </button>

          {/* Main Dropdown Menu - 6 Mandatory Items per dotori-menu_instruction.md */}
          {menuOpen && (
            <div
              className={`absolute left-0 mt-2.5 w-72 z-50 backdrop-blur-2xl border rounded-2xl shadow-2xl overflow-hidden text-sm animate-in fade-in zoom-in-95 duration-150 ${
                isLight
                  ? 'bg-white/98 border-slate-200 text-slate-800 shadow-slate-200/70'
                  : 'bg-[#12131d]/95 border-white/15 text-gray-100'
              }`}
            >
              {/* 1. dotoritools.com */}
              <div className={`border-b ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
                <button
                  onClick={() => setOpenSubMenu(openSubMenu === 'dotori' ? null : 'dotori')}
                  className={`w-full flex items-center justify-between px-4 py-3 text-left transition font-medium ${
                    isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                    <span>dotoritools.com</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${openSubMenu === 'dotori' ? 'rotate-90' : ''}`} />
                </button>

                {openSubMenu === 'dotori' && (
                  <div className={`px-2 py-1.5 space-y-1 ${isLight ? 'bg-slate-50' : 'bg-black/30'}`}>
                    <a
                      href="https://dotoritools.com"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition ${
                        isLight ? 'text-indigo-600 hover:bg-slate-100' : 'text-indigo-300 hover:bg-white/10'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>dotoritools.com 바로가기</span>
                      <ExternalLink className="w-3 h-3 ml-auto opacity-70" />
                    </a>
                  </div>
                )}
              </div>

              {/* 2. celebmypet.com */}
              <div className={`border-b ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
                <button
                  onClick={() => setOpenSubMenu(openSubMenu === 'celeb' ? null : 'celeb')}
                  className={`w-full flex items-center justify-between px-4 py-3 text-left transition font-medium ${
                    isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                    <span>celebmypet.com</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${isLight ? 'text-slate-400' : 'text-gray-400'} transition-transform ${openSubMenu === 'celeb' ? 'rotate-90' : ''}`} />
                </button>

                {openSubMenu === 'celeb' && (
                  <div className={`px-2 py-1.5 space-y-1 ${isLight ? 'bg-slate-50' : 'bg-black/30'}`}>
                    <a
                      href="https://celebmypet.com"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition ${
                        isLight ? 'text-indigo-600 hover:bg-slate-100' : 'text-indigo-300 hover:bg-white/10'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>celebmypet.com 바로가기</span>
                      <ExternalLink className="w-3 h-3 ml-auto opacity-70" />
                    </a>
                  </div>
                )}
              </div>

              {/* Dotori Family Apps Submenu */}
              <div className={`border-b ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
                <button
                  onClick={() => setOpenSubMenu(openSubMenu === 'family' ? null : 'family')}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition text-xs font-medium ${
                    isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Dotori Family Apps</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 text-gray-400 transition-transform ${openSubMenu === 'family' ? 'rotate-90' : ''}`} />
                </button>

                {openSubMenu === 'family' && (
                  <div className={`px-2 py-1.5 space-y-1 text-xs ${isLight ? 'bg-slate-50' : 'bg-black/30'}`}>
                    <div className={`flex items-center gap-2 px-3 py-1.5 ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                      <Video className="w-3.5 h-3.5 text-pink-500" />
                      <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>DSR (Screen Recorder)</span>
                      <span className="ml-auto text-[10px] text-pink-500 font-mono">Current</span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1.5 ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
                      <Film className="w-3.5 h-3.5 text-purple-500" />
                      <span>DVE (Video Editor)</span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1.5 ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
                      <Download className="w-3.5 h-3.5 text-indigo-500" />
                      <span>D4kD (4K Downloader)</span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1.5 ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
                      <QrCode className="w-3.5 h-3.5 text-teal-500" />
                      <span>Dotori QR Maker</span>
                    </div>
                  </div>
                )}
              </div>

              
                {/* 테마 선택 (도토리 테마 vs Fresh white) */}
                <div className={`border-b px-4 py-2.5 ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
                  <div className={`flex items-center justify-between text-xs font-semibold mb-2 ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                    <span className="flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-pink-500" />
                      테마 선택
                    </span>
                    <span className="text-[10px] text-pink-500 font-normal">
                      {theme === 'fresh-white' ? 'Fresh white' : '도토리 테마'}
                    </span>
                  </div>
                  <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/5'}`}>
                    <button
                      onClick={() => onSelectTheme?.('dotori')}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                        theme === 'dotori'
                          ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm font-bold'
                          : isLight
                          ? 'text-slate-600 hover:text-slate-900 hover:bg-white'
                          : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                      }`}
                    >
                      <Moon className="w-3 h-3 text-amber-400" />
                      <span>도토리</span>
                    </button>
                    <button
                      onClick={() => onSelectTheme?.('fresh-white')}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                        theme === 'fresh-white'
                          ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-sm font-bold'
                          : isLight
                          ? 'text-slate-600 hover:text-slate-900 hover:bg-white'
                          : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                      }`}
                    >
                      <Sun className="w-3 h-3 text-yellow-400" />
                      <span>Fresh white</span>
                    </button>
                  </div>
                </div>

              {/* 3. 이용 약관 및 저작권 고지 */}
              <div className={`border-b ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenLegal();
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-3 text-left transition font-medium cursor-pointer ${
                    isLight ? 'hover:bg-slate-100 text-emerald-600' : 'hover:bg-white/10 text-emerald-400'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>{t.termsTitle}</span>
                </button>
              </div>

              {/* 4. 버그 리포트 */}
              <div className={`border-b ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
                <a
                  href="https://dotori-flow.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`w-full flex items-center justify-between px-4 py-3 text-left transition font-medium cursor-pointer ${
                    isLight ? 'hover:bg-slate-100 text-amber-600' : 'hover:bg-white/10 text-amber-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bug className="w-4 h-4 text-amber-500" />
                    <span>{t.bugReport}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>

              {/* 5. About (앱정보) */}
              <div className={`border-b ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
                <button
                  id="menu-about"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAbout();
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-3 text-left transition font-medium cursor-pointer ${
                    isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-gray-200'
                  }`}
                >
                  <Info className="w-4 h-4 text-indigo-500" />
                  <span>{t.about}</span>
                </button>
              </div>

              {/* 6. 프로그램 닫기 */}
              <div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleCloseProgram();
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-3 text-left transition font-medium cursor-pointer ${
                    isLight ? 'hover:bg-red-50 text-red-600' : 'hover:bg-red-500/20 text-red-400'
                  }`}
                >
                  <Power className="w-4 h-4 text-red-500" />
                  <span>{t.closeApp}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Logo & title badge */}
        <div className="flex items-center gap-2.5">
          {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center overflow-hidden">
              <img
                src="/icon.png"
                alt="Dotori"
                className="w-full h-full object-cover rounded-[10px]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <Video className="w-4 h-4 text-white absolute inset-0 m-auto pointer-events-none opacity-40" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-lg text-[10px] font-black bg-pink-500 text-white tracking-wider">
                [DSR]
              </span>
              {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
                <h1
                  className={`text-sm sm:text-base font-bold tracking-tight ${
                    isLight
                      ? 'text-slate-900'
                      : 'bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent'
                  }`}
                >
                  {t.appName}
                </h1>
              )}
              <span
                className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border shadow-inner ${
                  isLight
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-indigo-950/80 text-indigo-300 border-indigo-700/50'
                }`}
              >
                {appVersion}
              </span>
            </div>
            <p className={`text-[10px] hidden sm:block ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              {t.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Smartphone / Wide Monitor Frame Toggle */}
        {onToggleMobileView && (
          <button
            onClick={onToggleMobileView}
            className={`p-2 rounded-xl border text-xs transition flex items-center gap-1.5 cursor-pointer ${
              isMobileView
                ? 'bg-pink-500/20 text-pink-500 border-pink-500/40'
                : isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
            }`}
            title={isMobileView ? t.desktopView : t.mobileView}
          >
            {isMobileView ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline text-[11px] font-medium">
              {isMobileView ? 'PC 와이드 뷰' : '스마트폰 뷰'}
            </span>
          </button>
        )}

        {/* Language Selector (ko, en, ja, zh) */}
        {onSelectLang && (
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className={`p-2 rounded-xl border text-xs transition flex items-center gap-1.5 cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700 hover:text-slate-900'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
              }`}
              title="언어 변경 (Language)"
            >
              <Languages className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-semibold uppercase text-[11px]">{currentLang}</span>
            </button>

            {langMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-28 z-50 backdrop-blur-2xl border rounded-xl shadow-2xl py-1 text-xs ${
                  isLight
                    ? 'bg-white/98 border-slate-200 text-slate-700'
                    : 'bg-[#12131d]/95 border-white/15 text-gray-300'
                }`}
              >
                {(['ko', 'en', 'ja', 'zh'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      onSelectLang(lang);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 flex items-center justify-between transition cursor-pointer ${
                      currentLang === lang
                        ? 'text-pink-500 font-bold bg-pink-500/10'
                        : isLight
                        ? 'text-slate-700 hover:bg-slate-100'
                        : 'text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <span>{lang === 'ko' ? '한국어' : lang === 'en' ? 'English' : lang === 'ja' ? '日本語' : '中文'}</span>
                    {currentLang === lang && <span className="w-1.5 h-1.5 rounded-full bg-pink-500" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Library count badge */}
        {recordedCount > 0 && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/20 text-pink-500 border border-pink-500/40">
            {recordedCount}
          </span>
        )}

        {/* About Info Button */}
        <button
          onClick={onOpenAbout}
          className={`p-2 rounded-xl border text-xs transition flex items-center gap-1.5 cursor-pointer ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700 hover:text-slate-900'
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
          }`}
          title="앱 정보"
        >
          <Sparkles className="w-3.5 h-3.5 text-pink-500" />
          <span className="hidden md:inline">정보</span>
        </button>
      </div>
    </header>
  );
};

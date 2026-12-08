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
  ExternalLink,
  ShieldCheck,
  Bug,
  Info,
  Power,
  Globe,
  Monitor,
  Smartphone,
  Languages,
  Sparkles,
  Camera,
  Copy,
  Download,
  Image as ImageIcon,
  Palette,
  Moon,
  Sun,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language } from '../types';

interface HeaderProps {
  theme: 'dotori' | 'fresh-white';
  onSelectTheme: (theme: 'dotori' | 'fresh-white') => void;
  currentLang: Language;
  onSelectLang: (lang: Language) => void;
  onOpenLegal: () => void;
  onOpenAbout: () => void;
  isMobileView: boolean;
  onToggleMobileView: () => void;
  hasImage: boolean;
  onQuickCopy: () => void;
  onQuickSave: () => void;
}

declare const __APP_VERSION__: string;

export const Header: React.FC<HeaderProps> = ({
  theme,
  onSelectTheme,
  currentLang,
  onSelectLang,
  onOpenLegal,
  onOpenAbout,
  isMobileView,
  onToggleMobileView,
  hasImage,
  onQuickCopy,
  onQuickSave,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const t = translations[currentLang] || translations.ko;
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DCT-20261026_2210';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCloseProgram = () => {
    if (window.confirm(t.confirmClose)) {
      window.close();
    }
  };

  return (
    <header className={`h-16 px-3 sm:px-5 ${theme === "fresh-white" ? "bg-white/90 border-slate-200 text-slate-900 shadow-sm" : "bg-[#0e0f18]/90 border-white/10 text-gray-100"} backdrop-blur-xl border-b flex items-center justify-between z-40 select-none`}>
      {/* Left Branding & Hamburger Menu */}
      <div className="flex items-center gap-3">
        {/* Hamburger Menu Container */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-300 hover:text-white transition cursor-pointer flex items-center justify-center shadow-sm"
            aria-label="Menu"
            title="Dotori Menu"
          >
            {menuOpen ? <X className="w-5 h-5 text-pink-400" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* 6 Mandatory Menu Items Dropdown */}
          {menuOpen && (
            <div className={`absolute left-0 mt-2 w-64 z-50 ${theme === "fresh-white" ? "bg-white/95 border-slate-200 text-slate-900 shadow-xl" : "bg-[#12131D]/95 border-white/15 text-gray-200 shadow-2xl"} backdrop-blur-2xl border rounded-2xl py-2 text-xs overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150`}>
              {/* 1. dotoritools.com */}
              <div className="border-b border-white/10 pb-1 mb-1">
                <a
                  href="https://dotoritools.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-2.5 transition font-medium group ${
                    theme === 'fresh-white'
                      ? 'text-slate-800 hover:bg-slate-100'
                      : 'text-gray-200 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                    <span className="font-bold text-white group-hover:text-pink-300 transition">dotoritools.com</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                </a>
              </div>

              {/* 2. celebmypet.com */}
              <div className="border-b border-white/10 pb-1 mb-1">
                <a
                  href="https://celebmypet.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-2.5 transition font-medium group ${
                    theme === 'fresh-white'
                      ? 'text-slate-800 hover:bg-slate-100'
                      : 'text-gray-200 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="font-semibold text-gray-300 group-hover:text-indigo-300 transition">celebmypet.com</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                </a>
              </div>

              {/* 3. 테마 선택 (Theme Selector: 도토리 테마 vs Fresh white) */}
              <div className="border-b border-white/10 pb-2 mb-1 px-3">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
                  <span className="font-semibold flex items-center gap-1.5 text-gray-300">
                    <Palette size={14} className="text-pink-400" />
                    테마 선택
                  </span>
                  <span className="text-[10px] font-mono text-indigo-400 font-bold">
                    {theme === 'fresh-white' ? 'Fresh white' : '도토리 테마'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/20 rounded-lg">
                  <button
                    type="button"
                    onClick={() => onSelectTheme('dotori')}
                    className={`px-2 py-1.5 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      theme === 'dotori'
                        ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                    }`}
                  >
                    <Moon size={12} />
                    도토리 테마
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTheme('fresh-white')}
                    className={`px-2 py-1.5 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      theme === 'fresh-white'
                        ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                    }`}
                  >
                    <Sun size={12} />
                    Fresh white
                  </button>
                </div>
              </div>

              {/* 4. 이용 약관 및 저작권 고지 (모달 열기) */}
              <div className="border-b border-white/10 pb-1 mb-1">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenLegal();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/10 text-left transition font-semibold text-emerald-400 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{t.termsTitle}</span>
                </button>
              </div>

              {/* 4. 버그 리포팅 (Dotori Flow) */}
              <div className="border-b border-white/10 pb-1 mb-1">
                <a
                  href="https://dotori-flow.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/10 text-left transition font-semibold text-amber-300 group"
                >
                  <div className="flex items-center gap-2.5">
                    <Bug className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="group-hover:text-amber-200 transition">{t.bugReport}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>

              {/* 5. About (앱 정보 모달) */}
              <div className="border-b border-white/10 pb-1 mb-1">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAbout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/10 text-left transition font-semibold text-gray-200 cursor-pointer"
                >
                  <Info className="w-4 h-4 text-indigo-400 shrink-0" />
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
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-red-500/20 text-left transition font-semibold text-red-400 cursor-pointer"
                >
                  <Power className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{t.closeApp}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Master Logo & Brand Badges */}
        <div className="flex items-center gap-2.5">
          {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/icon.png"
                alt="Dotori"
                className="w-full h-full object-cover rounded-[10px]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <Camera className="w-4 h-4 text-white absolute inset-0 m-auto pointer-events-none opacity-40" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-lg text-[10px] font-black bg-pink-500 text-white tracking-wider">
                [DCT]
              </span>
              {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
                <h1 className="text-sm sm:text-base font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-pink-200 bg-clip-text text-transparent">
                  {t.appName}
                </h1>
              )}
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-700/50 shadow-inner">
                {appVersion}
              </span>
            </div>
            <p className="text-[10px] text-gray-400 hidden lg:block leading-none mt-0.5">
              {t.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls Area */}
      <div className="flex items-center gap-2">
        {/* Status Pill: Capture Engine Ready */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
          <span className="font-medium text-emerald-300">{t.readyEngine}</span>
        </div>

        {/* Quick Copy to Clipboard Button (Enabled when image is loaded) */}
        {hasImage && (
          <button
            onClick={onQuickCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 text-white text-xs font-bold shadow-lg shadow-pink-500/25 hover:opacity-95 transition cursor-pointer"
            title={t.copyToClipboard}
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.copyToClipboard}</span>
          </button>
        )}

        {/* Quick Save Image Button */}
        {hasImage && (
          <button
            onClick={onQuickSave}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/15 transition cursor-pointer"
            title="다른 이름으로 저장 (Ctrl+S)"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden md:inline">다른 이름으로 저장</span>
          </button>
        )}

        {/* Smartphone Frame Simulation Toggle Button */}
        <button
          onClick={onToggleMobileView}
          className={`p-2 rounded-xl border text-xs transition flex items-center gap-1.5 cursor-pointer ${
            isMobileView
              ? 'bg-pink-500/20 text-pink-300 border-pink-500/40 shadow-sm'
              : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
          }`}
          title={isMobileView ? t.desktopView : t.mobileView}
        >
          {isMobileView ? <Monitor className="w-4 h-4 text-pink-400" /> : <Smartphone className="w-4 h-4" />}
          <span className="hidden xl:inline text-[11px] font-medium">
            {isMobileView ? t.desktopView : t.mobileView}
          </span>
        </button>

        {/* 4-Language Selector (KO, EN, JA, ZH) with persistent localStorage */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-xs text-gray-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="언어 선택 (Language)"
          >
            <Languages className="w-4 h-4 text-indigo-400" />
            <span className="font-bold uppercase text-[11px] tracking-wider">{currentLang}</span>
          </button>

          {langMenuOpen && (
            <div className="absolute right-0 mt-2 w-32 z-50 bg-[#12131D]/95 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl py-1 text-xs animate-in fade-in zoom-in-95 duration-100">
              {(['ko', 'en', 'ja', 'zh'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    onSelectLang(lang);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 hover:bg-white/10 flex items-center justify-between transition cursor-pointer ${
                    currentLang === lang ? 'text-pink-400 font-bold bg-pink-500/10' : 'text-gray-300'
                  }`}
                >
                  <span>
                    {lang === 'ko'
                      ? '한국어'
                      : lang === 'en'
                      ? 'English'
                      : lang === 'ja'
                      ? '日本語'
                      : '中文'}
                  </span>
                  {currentLang === lang && <span className="w-1.5 h-1.5 rounded-full bg-pink-500" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* About App Modal Trigger Button */}
        <button
          onClick={onOpenAbout}
          className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-xs text-gray-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer shadow-sm"
          title={t.about}
        >
          <Sparkles className="w-4 h-4 text-pink-400" />
          <span className="hidden md:inline font-medium">정보</span>
        </button>
      </div>
    </header>
  );
};

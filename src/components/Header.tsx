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
  Heart,
  Monitor,
  Smartphone,
  Languages,
  Sparkles,
  Palette,
  Moon,
  Sun,
  Image as ImageIcon,
  CheckCircle2,
  RefreshCw,
  Download,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language, Theme, ViewMode } from '../types';

interface HeaderProps {
  theme: Theme;
  onSelectTheme: (theme: Theme) => void;
  currentLang: Language;
  onSelectLang: (lang: Language) => void;
  onOpenLegal: () => void;
  onOpenAbout: () => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  isConverting: boolean;
  completedCount: number;
  totalCount: number;
  onConvertAll: () => void;
}

declare const __APP_VERSION__: string;

export const Header: React.FC<HeaderProps> = ({
  theme,
  onSelectTheme,
  currentLang,
  onSelectLang,
  onOpenLegal,
  onOpenAbout,
  viewMode,
  onToggleViewMode,
  isConverting,
  completedCount,
  totalCount,
  onConvertAll,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const t = translations[currentLang] || translations.ko;
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DIC-20261108_1730';
  const isLight = theme === 'fresh-white';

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
    if (window.confirm(t.closeConfirm)) {
      window.close();
    }
  };

  const languagesList: { code: Language; label: string; flag: string }[] = [
    { code: 'ko', label: '한국어 (KO)', flag: '🇰🇷' },
    { code: 'en', label: 'English (EN)', flag: '🇺🇸' },
    { code: 'ja', label: '日本語 (JA)', flag: '🇯🇵' },
    { code: 'zh', label: '中文 (ZH)', flag: '🇨🇳' },
  ];

  return (
    <header
      className={`h-16 px-3 sm:px-5 border-b flex items-center justify-between z-40 select-none transition-colors duration-200 ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-sm'
          : 'bg-[#0e0f18]/90 border-white/10 text-gray-100 backdrop-blur-xl'
      }`}
    >
      {/* Left: Branding & Hamburger Menu */}
      <div className="flex items-center gap-3">
        {/* Hamburger Menu Container */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center shadow-sm ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
            }`}
            aria-label="Menu"
            title="Dotori Menu"
          >
            {menuOpen ? <X className="w-5 h-5 text-pink-500" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* 7 Essential Menu Items Dropdown */}
          {menuOpen && (
            <div
              className={`absolute left-0 mt-2 w-72 z-50 rounded-2xl py-2 text-xs overflow-hidden shadow-2xl border backdrop-blur-2xl animate-in fade-in slide-in-from-top-2 duration-150 ${
                isLight
                  ? 'bg-white/95 border-slate-200 text-slate-800'
                  : 'bg-[#12131D]/95 border-white/15 text-gray-200'
              }`}
            >
              {/* 1. dotoritools.com */}
              <div className={`border-b pb-1 mb-1 ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
                <a
                  href="https://dotoritools.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-2.5 font-medium transition ${
                    isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-pink-500" />
                    <span className="font-bold">dotoritools.com</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                </a>
              </div>

              {/* 2. celebmypet.com */}
              <div className={`border-b pb-1 mb-1 ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
                <a
                  href="https://celebmypet.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-2.5 font-medium transition ${
                    isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500/20" />
                    <span className="font-semibold">celebmypet.com</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                </a>
              </div>

              {/* 3. 테마 선택 (도토리 다크 vs Fresh white 세그먼트 토글) */}
              <div className={`border-b pb-2 mb-1 px-3 ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
                <div className="flex items-center justify-between text-xs mb-1.5 pt-1">
                  <span className={`font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                    <Palette size={14} className="text-pink-500" />
                    {t.themeSelection}
                  </span>
                  <span className="text-[10px] font-mono text-indigo-500 font-bold">
                    {isLight ? 'Fresh white' : '도토리 다크'}
                  </span>
                </div>
                <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl ${isLight ? 'bg-slate-100' : 'bg-black/30'}`}>
                  <button
                    type="button"
                    onClick={() => onSelectTheme('dotori')}
                    className={`px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      !isLight
                        ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    <Moon size={12} />
                    {t.themeDark}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTheme('fresh-white')}
                    className={`px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isLight
                        ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                    }`}
                  >
                    <Sun size={12} />
                    {t.themeLight}
                  </button>
                </div>
              </div>

              {/* 4. 이용 약관 및 저작권 고지 (모달) */}
              <div className={`border-b pb-1 mb-1 ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenLegal();
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition font-semibold cursor-pointer ${
                    isLight ? 'hover:bg-slate-100 text-emerald-700' : 'hover:bg-white/10 text-emerald-400'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>{t.termsAndCopyright}</span>
                </button>
              </div>

              {/* 5. 버그 리포팅 (Dotori Flow) */}
              <div className={`border-b pb-1 mb-1 ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
                <a
                  href="https://dotori-flow.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition font-semibold group ${
                    isLight ? 'hover:bg-slate-100 text-amber-700' : 'hover:bg-white/10 text-amber-400'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bug className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{t.bugReport}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>

              {/* 6. About (앱 정보 모달) */}
              <div className={`border-b pb-1 mb-1 ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAbout();
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition font-semibold cursor-pointer ${
                    isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
                  }`}
                >
                  <Info className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>{t.aboutApp}</span>
                </button>
              </div>

              {/* 7. 프로그램 닫기 */}
              <div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleCloseProgram();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-rose-500/20 text-left transition font-semibold text-rose-500 cursor-pointer"
                >
                  <Power className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{t.closeApp}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Master Dotori Icon Badge */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center overflow-hidden">
            <img
              src="/icon.png"
              alt="Dotori"
              className="w-full h-full object-cover rounded-[10px]"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <ImageIcon className="w-4 h-4 text-white absolute inset-0 m-auto pointer-events-none opacity-40" />
          </div>

          {/* Title & App Prefix Badge */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold tracking-tight">
                Dotori Image Converter
              </span>
              <span className="px-1.5 py-0.2 rounded-md text-[10px] font-black bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-xs">
                {t.appPrefix}
              </span>
              {/* Dynamic build version badge */}
              <span
                className={`font-mono text-[10px] px-2 py-0.5 rounded-full font-bold hidden sm:inline-block ${
                  isLight
                    ? 'bg-slate-100 text-slate-600 border border-slate-200'
                    : 'bg-white/10 text-pink-400 border border-white/10'
                }`}
              >
                {appVersion}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Controls & CTA */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Status Pill */}
        <div
          className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
            isConverting
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
              : completedCount > 0 && completedCount === totalCount
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
              : isLight
              ? 'bg-slate-100 border-slate-200 text-slate-600'
              : 'bg-white/5 border-white/10 text-gray-400'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isConverting
                ? 'bg-amber-500 animate-ping'
                : completedCount > 0 && completedCount === totalCount
                ? 'bg-emerald-500'
                : 'bg-indigo-400 animate-pulse'
            }`}
          />
          <span>
            {isConverting
              ? `${t.statusConverting} (${completedCount}/${totalCount})`
              : completedCount > 0 && completedCount === totalCount
              ? t.statusDone
              : t.statusReady}
          </span>
        </div>

        {/* Smartphone Frame View Toggle */}
        <button
          onClick={onToggleViewMode}
          className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
            viewMode === 'mobile'
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20'
              : isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300'
          }`}
          title={viewMode === 'mobile' ? t.desktopView : t.smartphoneView}
        >
          {viewMode === 'mobile' ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
        </button>

        {/* Language Selector Dropdown */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className={`px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-200 hover:text-white'
            }`}
          >
            <Languages className="w-4 h-4 text-pink-500" />
            <span className="uppercase">{currentLang}</span>
          </button>

          {langMenuOpen && (
            <div
              className={`absolute right-0 mt-2 w-44 z-50 rounded-2xl py-1.5 text-xs shadow-2xl border backdrop-blur-2xl animate-in fade-in duration-150 ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800'
                  : 'bg-[#12131D] border-white/15 text-gray-200'
              }`}
            >
              {languagesList.map((item) => (
                <button
                  key={item.code}
                  onClick={() => {
                    onSelectLang(item.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left font-medium transition cursor-pointer ${
                    currentLang === item.code
                      ? 'bg-pink-500/10 text-pink-500 font-bold'
                      : isLight
                      ? 'hover:bg-slate-100 text-slate-700'
                      : 'hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{item.flag}</span>
                    <span>{item.label}</span>
                  </span>
                  {currentLang === item.code && <CheckCircle2 className="w-3.5 h-3.5 text-pink-500" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Primary CTA Button */}
        {totalCount > 0 && (
          <button
            onClick={onConvertAll}
            disabled={isConverting}
            className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl font-bold text-xs sm:text-sm text-white shadow-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              isConverting
                ? 'bg-gray-600 opacity-60 cursor-not-allowed'
                : 'bg-gradient-to-r from-pink-500 via-indigo-600 to-sky-500 hover:opacity-95 shadow-pink-500/25 active:scale-95'
            }`}
          >
            {isConverting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">{t.statusConverting}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t.convertAllJpg.split(' ')[0]} {t.convertAllJpg.split(' ')[1]}</span>
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
};


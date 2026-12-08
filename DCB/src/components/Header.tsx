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

import React, { useState } from 'react';
import {
  Menu as MenuIcon,
  Smartphone,
  Monitor,
  Copy,
  Plus,
  Wrench,
  Globe,
  Activity,
  Pause,
  Download
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface HeaderProps {
  version: string;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  isSmartphoneView: boolean;
  onToggleView: () => void;
  isMonitoring: boolean;
  onToggleMonitoring: () => void;
  onOpenMenu: () => void;
  onQuickCapture: () => void;
  onManualAdd: () => void;
  onOpenDevTools: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  version,
  lang,
  onLanguageChange,
  isSmartphoneView,
  onToggleView,
  isMonitoring,
  onToggleMonitoring,
  onOpenMenu,
  onQuickCapture,
  onManualAdd,
  onOpenDevTools
}) => {
  const t = translations[lang] || translations.ko;
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'ko', label: '한국어', flag: 'KR' },
    { code: 'en', label: 'English', flag: 'US' },
    { code: 'ja', label: '日本語', flag: 'JP' },
    { code: 'zh', label: '中文(简体)', flag: 'CN' }
  ];

  return (
    <header className="h-16 px-4 flex items-center justify-between border-b border-white/10 bg-[#090A10]/95 backdrop-blur-xl select-none z-30 shrink-0">
      {/* Left Brand Area */}
      <div className="flex items-center gap-3">
        {/* Hamburger Menu Button */}
        <button
          onClick={onOpenMenu}
          className="p-2.5 bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-xl transition text-slate-200 hover:text-white"
          title="Menu [≡]"
          aria-label="Menu"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        {/* Master Icon Badge */}
        {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
          <div className="p-1.5 rounded-xl bg-gradient-to-tr from-pink-500 to-indigo-500 shadow-md shadow-pink-500/20 flex items-center justify-center">
            <img
              src="/icon.png"
              alt="Dotori Master Icon"
              className="w-5 h-5 object-contain"
              onError={(e) => {
                // fallback if icon not found
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Title, Tag, Dynamic Version */}
        <div className="flex items-center gap-2">
          {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
            <h1 className="text-base font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-pink-300 bg-clip-text text-transparent">
              {t.appTitle}
            </h1>
          )}
          <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-pink-500/20 text-pink-400 font-bold border border-pink-500/30">
            DCB
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            v{version}
          </span>
          <span className="hidden xl:inline text-xs text-slate-400 ml-1 border-l border-white/10 pl-2">
            {t.appSubtitle}
          </span>
        </div>
      </div>

      {/* Right Controls Area */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Engine Status Pill */}
        <button
          onClick={onToggleMonitoring}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition backdrop-blur-md ${isMonitoring
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
            }`}
          title={isMonitoring ? t.engineActive : t.enginePaused}
        >
          <span className="relative flex h-2 w-2">
            {isMonitoring && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${isMonitoring ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
            ></span>
          </span>
          <span className="hidden md:inline">
            {isMonitoring ? t.engineActive : t.enginePaused}
          </span>
        </button>

        {/* Smartphone Frame Simulation Toggle */}
        <button
          onClick={onToggleView}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition text-slate-300 hover:text-white"
          title={isSmartphoneView ? t.wideView : t.smartphoneView}
        >
          {isSmartphoneView ? (
            <Monitor className="w-4 h-4 text-pink-400" />
          ) : (
            <Smartphone className="w-4 h-4 text-indigo-400" />
          )}
        </button>

        {/* DevTools Generator Modal Trigger */}
        <button
          onClick={onOpenDevTools}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition"
          title={t.devTools}
        >
          <Wrench className="w-3.5 h-3.5 text-indigo-400" />
          <span>{t.devTools}</span>
        </button>

        {/* Language Selector */}
        <div className="relative">
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 transition"
            title={t.language}
          >
            <Globe className="w-3.5 h-3.5 text-pink-400" />
            <span className="uppercase">{lang}</span>
          </button>

          {langMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-36 bg-[#12131D]/95 backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100"
              onMouseLeave={() => setLangMenuOpen(false)}
            >
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    onLanguageChange(l.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition ${lang === l.code
                      ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white font-bold border border-pink-500/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                >
                  <span>{l.label}</span>
                  <span className="font-mono text-[10px] text-slate-400">{l.flag}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Primary CTA: Quick Capture / Add */}
        <button
          onClick={onQuickCapture}
          className="dotori-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
          title={t.quickCapture}
        >
          <Copy className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.quickCapture}</span>
        </button>
      </div>
    </header>
  );
};

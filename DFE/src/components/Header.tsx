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
  Menu,
  Smartphone,
  Monitor,
  Globe,
  Sparkles,
  Check
} from 'lucide-react';
import { Language, Translations } from '../i18n/translations';
import { APP_VERSION } from '../utils/version';

interface HeaderProps {
  onToggleMenu: () => void;
  isSmartphoneView: boolean;
  onToggleSmartphoneView: () => void;
  currentLang: Language;
  onSelectLang: (lang: Language) => void;
  t: Translations;
  isScanning?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleMenu,
  isSmartphoneView,
  onToggleSmartphoneView,
  currentLang,
  onSelectLang,
  t,
  isScanning = false
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const languages: Array<{ code: Language; label: string; flag: string }> = [
    { code: 'ko', label: '한국어', flag: '🇰🇷' },
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'ja', label: '日本語', flag: '🇯🇵' },
    { code: 'zh', label: '简体中文', flag: '🇨🇳' }
  ];

  return (
    <header className="h-16 px-4 border-b border-white/10 bg-[#0A0A0F]/90 backdrop-blur-xl flex items-center justify-between shrink-0 select-none z-30 relative">
      {/* Left: Hamburger + Master Icon + Title + Acronym + Version */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMenu}
          title="Menu"
          className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition text-gray-300 hover:text-white flex items-center justify-center cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Master Logo Icon */}
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="w-9 h-9 rounded-xl p-0.5 bg-gradient-to-tr from-pink-500 via-indigo-500 to-cyan-400 shadow-md shadow-pink-500/20 group-hover:scale-105 transition">
            <img
              src="/icon.png"
              alt="DFE Icon"
              className="w-full h-full object-contain rounded-[10px] bg-[#0A0A0F]"
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-white group-hover:text-pink-400 transition">
                {t.appName}
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-md bg-pink-500/20 text-pink-400 border border-pink-500/30">
                {t.badge}
              </span>
              <span className="hidden md:inline-block font-mono text-[11px] text-gray-400 px-2 py-0.5 bg-white/5 border border-white/10 rounded-md">
                v{APP_VERSION}
              </span>
            </div>
            <span className="text-[11px] text-gray-400 hidden lg:inline-block leading-none mt-0.5">
              {t.appSubtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Right Controls: Smartphone simulation toggle + Status pill + Language Selector */}
      <div className="flex items-center gap-2.5">
        {/* Smartphone View Toggle (Dotori Signature Feature) */}
        <button
          onClick={onToggleSmartphoneView}
          title={isSmartphoneView ? t.wideMode : t.smartphoneMode}
          className={`p-2 rounded-xl border transition flex items-center gap-1.5 text-xs ${
            isSmartphoneView
              ? 'bg-pink-500/20 text-pink-400 border-pink-500/40 shadow-sm shadow-pink-500/20'
              : 'bg-white/5 text-gray-400 hover:text-white border-white/10 hover:bg-white/10'
          }`}
        >
          {isSmartphoneView ? (
            <>
              <Monitor className="w-4 h-4" />
              <span className="hidden sm:inline font-medium">{t.wideMode}</span>
            </>
          ) : (
            <>
              <Smartphone className="w-4 h-4" />
              <span className="hidden sm:inline font-medium">{t.smartphoneMode}</span>
            </>
          )}
        </button>

        {/* Engine Status Pill */}
        <div className="hidden sm:flex items-center gap-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 px-3.5 py-1.5 text-xs">
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isScanning ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            ></span>
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isScanning ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            ></span>
          </span>
          <span className="text-gray-300 font-medium">
            {isScanning ? t.scanning : t.engineReady}
          </span>
        </div>

        {/* Multilingual Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-200 transition"
          >
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-semibold uppercase">{currentLang}</span>
          </button>

          {langMenuOpen && (
            <div className="absolute right-0 top-11 w-36 bg-[#12131D] border border-white/15 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    onSelectLang(l.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition ${
                    currentLang === l.code
                      ? 'bg-pink-500/20 text-pink-400 font-bold'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                  </span>
                  {currentLang === l.code && <Check className="w-3.5 h-3.5 text-pink-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

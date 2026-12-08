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

import React from 'react';
import { Menu, Smartphone, Monitor, Minimize2, Languages } from 'lucide-react';
import { Language, Translations } from '../i18n/translations';
import versionInfo from '../version.json';

interface HeaderProps {
  t: Translations;
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onToggleMenu: () => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
  isPlaying: boolean;
  trackTitle?: string;
  onMinimizeToTray: () => void;
  isElectron: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  currentLang,
  onLanguageChange,
  onToggleMenu,
  isPhoneFrame,
  onTogglePhoneFrame,
  isPlaying,
  trackTitle,
  onMinimizeToTray,
  isElectron,
}) => {
  const appVersion = (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : versionInfo.version) || 'DMP-DEV';

  return (
    <header className="h-16 px-4 sm:px-6 flex items-center justify-between border-b border-white/10 bg-[#0A0A0F]/90 backdrop-blur-xl z-30 select-none">
      {/* Left: Hamburger & Brand Info */}
      <div className="flex items-center gap-3">
        {/* Hamburger */}
        <button
          onClick={onToggleMenu}
          className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-200 hover:text-white transition"
          title="도토리 메뉴"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Master Icon Badge */}
        {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
          <div className="w-9 h-9 rounded-xl p-[2px] bg-gradient-to-tr from-pink-500 via-indigo-500 to-sky-400 shadow-md shadow-pink-500/20">
            <div className="w-full h-full rounded-[10px] bg-[#0e0f18] flex items-center justify-center overflow-hidden">
              <img src="./icon.png" alt="Dotori Icon" className="w-6 h-6 object-contain" />
            </div>
          </div>
        )}

        {/* App Title & Badges */}
        <div className="flex items-center gap-2">
          {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
            <span className="font-extrabold text-sm sm:text-base tracking-tight text-white hidden xs:inline">
              {t.appName}
            </span>
          )}
          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-pink-500/20 text-pink-300 border border-pink-500/30">
            {t.appTag}
          </span>
          <span className="hidden sm:inline font-mono text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            v{appVersion}
          </span>
        </div>

        {/* Smartphone Frame Toggle (Dotori Signature Feature) */}
        <button
          onClick={onTogglePhoneFrame}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white text-xs transition ml-1"
          title={isPhoneFrame ? t.wideFrame : t.phoneFrame}
        >
          {isPhoneFrame ? <Monitor className="w-3.5 h-3.5 text-indigo-400" /> : <Smartphone className="w-3.5 h-3.5 text-pink-400" />}
          <span>{isPhoneFrame ? t.wideFrame : t.phoneFrame}</span>
        </button>
      </div>

      {/* Right: Controls & Language */}
      <div className="flex items-center gap-2.5">
        {/* Status Pill */}
        <div className="hidden lg:flex items-center gap-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 px-3.5 py-1.5 text-xs text-gray-300">
          <span
            className={`w-2 h-2 rounded-full ${
              isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'
            }`}
          />
          <span className="truncate max-w-[150px]">
            {isPlaying ? (trackTitle || t.nowPlaying) : t.waitingPlayback}
          </span>
        </div>

        {/* Language Selector */}
        <div className="relative flex items-center bg-white/5 border border-white/10 rounded-xl px-2 py-1 text-xs text-gray-300 hover:bg-white/10 transition">
          <Languages className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
          <select
            value={currentLang}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            aria-label="언어 선택 (Language)"
            className="bg-transparent text-gray-200 text-xs focus:outline-none cursor-pointer pr-1"
          >
            <option value="ko" className="bg-[#12131D] text-gray-200">한국어 (KO)</option>
            <option value="en" className="bg-[#12131D] text-gray-200">English (EN)</option>
            <option value="ja" className="bg-[#12131D] text-gray-200">日本語 (JA)</option>
            <option value="zh" className="bg-[#12131D] text-gray-200">中文 (ZH)</option>
          </select>
        </div>

        {/* Minimize to Tray (Windows / Electron) */}
        {isElectron && (
          <button
            onClick={onMinimizeToTray}
            className="p-2 rounded-xl bg-white/5 hover:bg-pink-500/20 text-gray-300 hover:text-pink-300 border border-white/10 transition"
            title={t.trayNotification}
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};

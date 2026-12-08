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
import { Menu, Globe2, Smartphone, Monitor } from 'lucide-react';
import { Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';

interface HeaderProps {
  theme: AppTheme;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onToggleMenu: () => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
  status: 'ready' | 'busy' | 'done' | 'failed';
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  lang,
  onLanguageChange,
  onToggleMenu,
  isPhoneFrame,
  onTogglePhoneFrame,
  status,
}) => {
  const t = translations[lang];
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DPF-20261107_2100';

  const getStatusColor = () => {
    switch (status) {
      case 'ready':
        return 'bg-emerald-400';
      case 'busy':
        return 'bg-amber-400 animate-ping';
      case 'done':
        return 'bg-sky-400';
      case 'failed':
        return 'bg-rose-400';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'ready':
        return t.statusReady;
      case 'busy':
        return t.statusBusy;
      case 'done':
        return t.statusDone;
      case 'failed':
        return t.statusFailed;
    }
  };

  const isLight = theme === 'fresh-white';

  return (
    <header className={`h-16 px-4 flex items-center justify-between border-b backdrop-blur-xl transition-colors duration-200 z-30 shrink-0 ${
      isLight 
        ? 'bg-white/95 border-slate-200/90 text-slate-900 shadow-xs' 
        : 'bg-[#12131D]/90 border-white/10 text-white'
    }`}>
      {/* Left: Brand & Menu */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMenu}
          className={`p-2 rounded-xl transition cursor-pointer ${
            isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
          }`}
          aria-label="Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          {/* Master Icon Badge with Pink-Indigo Gradient Border */}
          {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
            <div className="relative p-0.5 rounded-xl bg-gradient-to-tr from-pink-500 via-indigo-500 to-sky-500 shadow-md shadow-pink-500/20">
              <div className={`p-1 rounded-[10px] ${isLight ? 'bg-white' : 'bg-[#0A0A0F]'}`}>
                <img 
                  src="./icon.png" 
                  alt="Dotori Icon" 
                  className="w-6 h-6 object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
              <h1 className="font-bold text-base tracking-tight flex items-center gap-1.5">
                <span>Dotori</span>
                <span className="bg-gradient-to-r from-pink-500 to-indigo-500 bg-clip-text text-transparent">
                  PDF Studio
                </span>
              </h1>
            )}

            {/* Prefix Badge */}
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              DPF
            </span>

            {/* Dynamic Version Badge */}
            <span className={`font-mono text-[10px] px-2 py-0.5 rounded-full border hidden sm:inline-block ${
              isLight 
                ? 'bg-slate-100 border-slate-200 text-slate-600' 
                : 'bg-white/5 border-white/10 text-gray-400'
            }`}>
              {version}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Controls & Actions */}
      <div className="flex items-center gap-2">
        {/* Status Pill */}
        <div className={`hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium border ${
          isLight
            ? 'bg-slate-100/90 border-slate-200 text-slate-700'
            : 'bg-white/5 border-white/10 text-gray-300'
        }`}>
          <span className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
          <span>{getStatusText()}</span>
        </div>

        {/* Smartphone Frame Toggle */}
        <button
          onClick={onTogglePhoneFrame}
          className={`p-2 rounded-xl transition cursor-pointer ${
            isPhoneFrame 
              ? 'bg-pink-500 text-white' 
              : isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-300'
          }`}
          title="Toggle Phone Frame View"
        >
          {isPhoneFrame ? <Smartphone className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
        </button>

        {/* Global 4 Language Selector */}
        <div className="relative">
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border ${
            isLight
              ? 'bg-slate-100 border-slate-200 text-slate-800'
              : 'bg-white/5 border-white/10 text-gray-200'
          }`}>
            <Globe2 className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={lang}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="bg-transparent border-none outline-hidden cursor-pointer uppercase text-xs font-bold"
            >
              <option value="ko" className="bg-slate-900 text-white">KO</option>
              <option value="en" className="bg-slate-900 text-white">EN</option>
              <option value="ja" className="bg-slate-900 text-white">JA</option>
              <option value="zh" className="bg-slate-900 text-white">ZH</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};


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
import { Globe, Heart, FileText, Bug, Info, X, ExternalLink, Palette, Moon, Sun } from 'lucide-react';
import { Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onOpenTerms: () => void;
  onOpenAbout: () => void;
  theme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  lang,
  onOpenTerms,
  onOpenAbout,
  theme,
  onSelectTheme,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];

  const handleExitApp = () => {
    if (window.confirm(t.exitConfirm)) {
      window.close();
    }
  };

  const isLight = theme === 'fresh-white';

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs" 
        onClick={onClose} 
      />

      {/* Menu dropdown */}
      <div className={`absolute top-16 left-4 z-50 w-72 backdrop-blur-2xl rounded-2xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-150 ${
        isLight
          ? 'bg-white/95 border border-slate-200/90 text-slate-900 shadow-xl shadow-slate-300/40'
          : 'bg-[#12131D]/95 border border-white/15 text-gray-200'
      }`}>
        <div className={`px-3 py-2 border-b mb-1 ${isLight ? 'border-slate-200/80' : 'border-white/10'}`}>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>Dotori Tools Ecosystem</span>
          </div>
        </div>

        {/* 1. dotoritools.com */}
        <a
          href="https://dotoritools.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition group ${
            isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
          }`}
          onClick={onClose}
        >
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
            <span>dotoritools.com</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
        </a>

        {/* 2. celebmypet.com */}
        <a
          href="https://celebmypet.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition group ${
            isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
          }`}
          onClick={onClose}
        >
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-pink-500 fill-pink-500/20 group-hover:scale-110 transition-transform" />
            <span>celebmypet.com</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
        </a>

        {/* 3. Theme Toggle */}
        <div className={`px-3 py-2 my-1 rounded-xl ${isLight ? 'bg-slate-100/80' : 'bg-white/5'}`}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2 text-xs font-medium">
              <Palette className="w-3.5 h-3.5 text-indigo-400" />
              <span>{t.themeTitle}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-black/10">
            <button
              onClick={() => onSelectTheme('dotori')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                theme === 'dotori'
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Moon className="w-3 h-3" />
              <span>{t.themeDark}</span>
            </button>
            <button
              onClick={() => onSelectTheme('fresh-white')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                theme === 'fresh-white'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : isLight ? 'text-slate-500 hover:text-slate-900' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Sun className="w-3 h-3 text-amber-500" />
              <span>{t.themeLight}</span>
            </button>
          </div>
        </div>

        {/* 4. Terms of Service & Copyright */}
        <button
          onClick={() => { onClose(); onOpenTerms(); }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition text-left cursor-pointer ${
            isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-400" />
          <span>{t.termsTitle}</span>
        </button>

        {/* 5. Bug Report (Dotori Flow) */}
        <a
          href="https://dotori-flow.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition group ${
            isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
          }`}
          onClick={onClose}
        >
          <div className="flex items-center gap-2.5">
            <Bug className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>{t.bugReport}</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
        </a>

        {/* 6. About Modal */}
        <button
          onClick={() => { onClose(); onOpenAbout(); }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition text-left cursor-pointer ${
            isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
          }`}
        >
          <Info className="w-4 h-4 text-violet-400" />
          <span>{t.aboutTitle}</span>
        </button>

        {/* Divider */}
        <div className={`my-1 border-t ${isLight ? 'border-slate-200/80' : 'border-white/10'}`} />

        {/* 7. Exit App */}
        <button
          onClick={handleExitApp}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition text-left text-rose-400 cursor-pointer ${
            isLight ? 'hover:bg-rose-50' : 'hover:bg-rose-500/10'
          }`}
        >
          <X className="w-4 h-4" />
          <span className="font-medium">{t.exitApp}</span>
        </button>
      </div>
    </>
  );
};


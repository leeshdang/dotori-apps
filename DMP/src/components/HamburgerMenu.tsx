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
import { Globe, Heart, Shield, Bug, Info, XCircle, ExternalLink, Palette, Moon, Sun } from 'lucide-react';
import { Language, Translations } from '../i18n/translations';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: Language;
  t: Translations;
  onOpenTerms: () => void;
  onOpenAbout: () => void;
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  t,
  onOpenTerms,
  onOpenAbout,
  theme = 'dotori',
  onSelectTheme,
}) => {
  if (!isOpen) return null;
  const isFresh = theme === 'fresh-white';

  const handleExit = () => {
    if (window.confirm(t.menuCloseConfirm)) {
      const api = (window as any).electronAPI;
      if (typeof api?.quitApp === 'function') {
        api.quitApp();
      } else if (typeof api?.closeApp === 'function') {
        api.closeApp();
      } else {
        window.close();
      }
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`absolute top-16 left-4 z-50 w-72 ${
        isFresh ? 'bg-white/95 border-slate-200 text-slate-900 shadow-xl' : 'bg-[#12131D]/95 border-white/15 text-gray-200 shadow-2xl'
      } backdrop-blur-2xl border rounded-2xl p-2 animate-in fade-in zoom-in-95 duration-150`}>
        {/* 1. dotoritools.com */}
        <a
          href="https://dotoritools.com"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition group ${
            isFresh ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/10 text-gray-200 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold">{t.menuPortal}</span>
          </div>
          <ExternalLink className={`w-3.5 h-3.5 ${isFresh ? 'text-slate-400 group-hover:text-slate-600' : 'text-gray-500 group-hover:text-gray-300'}`} />
        </a>

        {/* 2. celebmypet.com */}
        <a
          href="https://celebmypet.com"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition group ${
            isFresh ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/10 text-gray-200 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-pink-400" />
            <span className="text-xs font-semibold">{t.menuCeleb}</span>
          </div>
          <ExternalLink className={`w-3.5 h-3.5 ${isFresh ? 'text-slate-400 group-hover:text-slate-600' : 'text-gray-500 group-hover:text-gray-300'}`} />
        </a>

        {/* Divider */}
        <div className={`h-px my-1 ${isFresh ? 'bg-slate-200' : 'bg-white/10'}`} />

        {/* 테마 선택 (도토리 테마 vs Fresh white) */}
        <div className={`px-3 py-2 border-b ${isFresh ? 'border-slate-200' : 'border-white/10'}`}>
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className={`flex items-center gap-1.5 ${isFresh ? 'text-slate-700' : 'text-slate-300'}`}>
              <Palette className="w-3.5 h-3.5 text-pink-400" />
              테마 선택
            </span>
            <span className="text-[10px] text-pink-400 font-semibold">
              {isFresh ? 'Fresh white' : '도토리 테마'}
            </span>
          </div>
          <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${
            isFresh ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/5'
          }`}>
            <button
              onClick={() => onSelectTheme?.('dotori')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                !isFresh
                  ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <Moon className="w-3 h-3 text-amber-400" />
              <span>도토리</span>
            </button>
            <button
              onClick={() => onSelectTheme?.('fresh-white')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                isFresh
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sun className="w-3 h-3 text-yellow-300" />
              <span>Fresh white</span>
            </button>
          </div>
        </div>

        {/* 3. 이용 약관 및 저작권 고지 */}
        <button
          onClick={() => {
            onClose();
            onOpenTerms();
          }}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition w-full text-left ${
            isFresh ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/10 text-gray-200 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold">{t.menuTerms}</span>
          </div>
        </button>

        {/* 4. 버그 리포팅 */}
        <a
          href="https://dotori-flow.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition group ${
            isFresh ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/10 text-gray-200 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Bug className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold">{t.menuBugReport}</span>
          </div>
          <ExternalLink className={`w-3.5 h-3.5 ${isFresh ? 'text-slate-400 group-hover:text-slate-600' : 'text-gray-500 group-hover:text-gray-300'}`} />
        </a>

        {/* 5. About (앱 정보) */}
        <button
          onClick={() => {
            onClose();
            onOpenAbout();
          }}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition w-full text-left ${
            isFresh ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/10 text-gray-200 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-semibold">{t.menuAbout}</span>
          </div>
        </button>

        {/* Divider */}
        <div className={`h-px my-1 ${isFresh ? 'bg-slate-200' : 'bg-white/10'}`} />

        {/* 6. 프로그램 닫기 */}
        <button
          onClick={handleExit}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition w-full text-left ${
            isFresh ? 'hover:bg-red-50 text-red-600' : 'hover:bg-red-500/20 text-red-400 hover:text-red-300'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <XCircle className="w-4 h-4 text-red-400" />
            <span className="text-xs font-semibold">{t.menuClose}</span>
          </div>
        </button>
      </div>
    </>
  );
};

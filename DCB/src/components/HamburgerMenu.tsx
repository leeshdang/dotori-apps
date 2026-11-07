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
import { 
  ExternalLink, 
  FileText, 
  Bug, 
  Info, 
  Power, 
  Download, 
  Upload, 
  Trash2, 
  X,
  Sparkles,
  ShieldCheck,
  Palette,
  Moon,
  Sun
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onOpenTerms: () => void;
  onOpenAbout: () => void;
  onExport: (format: 'json' | 'markdown' | 'txt') => void;
  onImport: () => void;
  onClearAll: () => void;
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  lang,
  onOpenTerms,
  onOpenAbout,
  onExport,
  onImport,
  onClearAll,
  theme = 'dotori',
  onSelectTheme
}) => {
  if (!isOpen) return null;
  const t = translations[lang] || translations.ko;

  const handleOpenLink = (url: string) => {
    if (window.electronAPI) {
      window.electronAPI.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleExitApp = () => {
    if (window.confirm('프로그램을 종료하시겠습니까? (Exit application?)')) {
      if (window.electronAPI) {
        window.electronAPI.closeApp();
      } else {
        window.close();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      {/* Dark backdrop with blur */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

      {/* Drawer Menu */}
      <div
        className={`relative w-80 max-w-[85vw] h-full ${
          theme === 'fresh-white'
            ? 'bg-white/95 border-slate-200 text-slate-900 shadow-xl'
            : 'bg-[#12131D]/95 border-white/15 text-gray-200 shadow-2xl'
        } backdrop-blur-2xl border-r p-5 flex flex-col justify-between animate-in slide-in-from-left duration-200 z-10`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div>
          <div className={`flex items-center justify-between pb-4 border-b ${
            theme === 'fresh-white' ? 'border-slate-200' : 'border-white/10'
          }`}>
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-gradient-to-tr from-pink-500 to-indigo-500 shadow-md">
                <img src="/icon.png" alt="Icon" className="w-4 h-4 object-contain" />
              </div>
              <span className={`font-bold text-sm ${theme === 'fresh-white' ? 'text-slate-900' : 'text-white'}`}>Dotori Tools</span>
            </div>
            <button
              onClick={onClose}
              className={`p-1.5 rounded-lg transition ${
                theme === 'fresh-white' ? 'hover:bg-slate-100 text-slate-500 hover:text-slate-900' : 'hover:bg-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 6 Mandatory Menu Items */}
          <div className="mt-4 space-y-1">
            {/* 1. dotoritools.com */}
            <button
              onClick={() => handleOpenLink('https://dotoritools.com')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition group text-left ${
                theme === 'fresh-white' ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/5 text-slate-200 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
                <span className="text-sm font-medium">{t.menuPortal}</span>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-pink-400 transition" />
            </button>

            {/* 2. celebmypet.com */}
            <button
              onClick={() => handleOpenLink('https://celebmypet.com')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition group text-left ${
                theme === 'fresh-white' ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/5 text-slate-200 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-medium">{t.menuPet}</span>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition" />
            </button>

            
            {/* 테마 선택 (도토리 테마 vs Fresh white) */}
            <div className={`px-3 py-2 border-b ${theme === 'fresh-white' ? 'border-slate-200' : 'border-white/10'}`}>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className={`flex items-center gap-1.5 ${theme === 'fresh-white' ? 'text-slate-700' : 'text-slate-300'}`}>
                  <Palette className="w-3.5 h-3.5 text-pink-500" />
                  테마 선택
                </span>
                <span className="text-[10px] text-pink-500 font-semibold">
                  {theme === 'fresh-white' ? 'Fresh white' : '도토리 테마'}
                </span>
              </div>
              <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${
                theme === 'fresh-white' ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/5'
              }`}>
                <button
                  onClick={() => onSelectTheme?.('dotori')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    theme === 'dotori'
                      ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm font-bold'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  <Moon className="w-3 h-3 text-amber-400" />
                  <span>도토리</span>
                </button>
                <button
                  onClick={() => onSelectTheme?.('fresh-white')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    theme === 'fresh-white'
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
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition group text-left cursor-pointer ${
                theme === 'fresh-white' ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/5 text-slate-200 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span className="text-sm font-medium">{t.menuTerms}</span>
              </div>
              <FileText className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition" />
            </button>

            {/* 4. 버그 리포팅 (Dotori Flow) */}
            <button
              onClick={() => handleOpenLink('https://dotori-flow.vercel.app/')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition group text-left cursor-pointer ${
                theme === 'fresh-white' ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/5 text-slate-200 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Bug className="w-4 h-4 text-rose-400" />
                <span className="text-sm font-medium">{t.menuBug}</span>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-rose-400 transition" />
            </button>

            {/* 5. About (앱 정보) */}
            <button
              onClick={() => {
                onClose();
                onOpenAbout();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition group text-left cursor-pointer ${
                theme === 'fresh-white' ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950' : 'hover:bg-white/5 text-slate-200 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Info className="w-4 h-4 text-sky-400" />
                <span className="text-sm font-medium">{t.menuAbout}</span>
              </div>
            </button>

            {/* 6. 프로그램 닫기 */}
            <button
              onClick={handleExitApp}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition group text-left cursor-pointer ${
                theme === 'fresh-white' ? 'hover:bg-red-50 text-red-600 hover:text-red-700' : 'hover:bg-red-500/10 text-red-400 hover:text-red-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <Power className="w-4 h-4 text-red-400" />
                <span className="text-sm font-medium">{t.menuExit}</span>
              </div>
            </button>
          </div>

          {/* Data Tools Section */}
          <div className={`mt-6 pt-5 border-t ${theme === 'fresh-white' ? 'border-slate-200' : 'border-white/10'} space-y-1`}>
            <div className={`text-[11px] font-semibold px-3 pb-1 tracking-wider uppercase ${
              theme === 'fresh-white' ? 'text-slate-500' : 'text-slate-400'
            }`}>
              Data & Storage
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => onExport('json')}
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                  theme === 'fresh-white' ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-slate-200'
                }`}
                title="Export as JSON"
              >
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span>JSON 내보내기</span>
              </button>
              <button
                onClick={() => onExport('markdown')}
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                  theme === 'fresh-white' ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-slate-200'
                }`}
                title="Export as Markdown"
              >
                <Download className="w-3.5 h-3.5 text-pink-400" />
                <span>MD 내보내기</span>
              </button>
            </div>

            <button
              onClick={onImport}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                theme === 'fresh-white' ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.menuImport}</span>
            </button>

            <button
              onClick={onClearAll}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                theme === 'fresh-white' ? 'hover:bg-red-50 text-red-600' : 'hover:bg-red-500/10 text-red-400'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
              <span>{t.clearAll}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className={`pt-4 border-t ${theme === 'fresh-white' ? 'border-slate-200 text-slate-500' : 'border-white/10 text-slate-400'} text-[11px] space-y-1`}>
          <div className={`font-semibold ${theme === 'fresh-white' ? 'text-slate-700' : 'text-slate-300'}`}>Dotori Clip Board (DCB)</div>
          <div>개발자 : leeshdang@gmail.com</div>
          <div className="text-[10px] text-slate-400">© 2026 Dotori Tools. All rights reserved.</div>
        </div>
      </div>
    </div>
  );
};

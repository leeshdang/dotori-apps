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

import React, { useEffect, useRef } from 'react';
import {
  Globe,
  PawPrint,
  ShieldCheck,
  Bug,
  Info,
  LogOut,
  ExternalLink,
  Layers,
  Palette,
  Moon,
  Sun
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { fsService } from '../services/fsService';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTerms: () => void;
  onOpenAbout: () => void;
  t: Translations;
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  onOpenTerms,
  onOpenAbout,
  t,
  theme = 'dotori',
  onSelectTheme
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExternalLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleExitApp = async () => {
    if (window.confirm('프로그램을 종료하시겠습니까?')) {
      onClose();
      await fsService.closeApp();
    }
  };

  return (
    <div
      ref={menuRef}
      className={`absolute top-16 left-4 z-50 w-72 ${
        theme === 'fresh-white'
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-xl'
          : 'bg-[#12131D]/95 border-white/15 text-gray-200 shadow-2xl'
      } backdrop-blur-2xl border rounded-2xl p-2 animate-in fade-in zoom-in-95 duration-150`}
    >
      <div className={`px-3 py-2 border-b ${theme === 'fresh-white' ? 'border-slate-200' : 'border-white/10'} mb-1 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-pink-400" />
          <span className={`text-xs font-bold ${theme === 'fresh-white' ? 'text-slate-800' : 'text-gray-200'} uppercase tracking-wider`}>{t.menuTitle}</span>
        </div>
        <span className={`text-[10px] font-mono ${theme === 'fresh-white' ? 'text-slate-500 bg-slate-100' : 'text-gray-400 bg-white/5'} px-2 py-0.5 rounded`}>DFE</span>
      </div>

      <div className="space-y-0.5">
        {/* Item 1: dotoritools.com */}
        <button
          onClick={() => handleExternalLink('https://dotoritools.com')}
          className={`w-full flex items-center justify-between px-3 py-2.5 text-xs ${
            theme === 'fresh-white' ? 'text-slate-800 hover:text-slate-900 hover:bg-slate-100' : 'text-gray-200 hover:text-white hover:bg-white/10'
          } rounded-xl transition group`}
        >
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition" />
            <span className="font-medium">{t.menuPortal}</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-cyan-400 transition" />
        </button>

        {/* Item 2: celebmypet.com */}
        <button
          onClick={() => handleExternalLink('https://celebmypet.com')}
          className={`w-full flex items-center justify-between px-3 py-2.5 text-xs ${
            theme === 'fresh-white' ? 'text-slate-800 hover:text-slate-900 hover:bg-slate-100' : 'text-gray-200 hover:text-white hover:bg-white/10'
          } rounded-xl transition group`}
        >
          <div className="flex items-center gap-2.5">
            <PawPrint className="w-4 h-4 text-pink-400 group-hover:scale-110 transition" />
            <span className="font-medium">{t.menuCelebMyPet}</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-pink-400 transition" />
        </button>

        <div className={`h-px ${theme === 'fresh-white' ? 'bg-slate-200' : 'bg-white/10'} my-1`}></div>

        {/* 테마 선택 (도토리 테마 vs Fresh white) */}
        <div className={`px-3 py-2 border-b ${theme === 'fresh-white' ? 'border-slate-200' : 'border-white/10'}`}>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-pink-400" />
              테마 선택
            </span>
            <span className="text-[10px] text-pink-400 font-normal">
              {theme === 'fresh-white' ? 'Fresh white' : '도토리 테마'}
            </span>
          </div>
          <div className={`grid grid-cols-2 gap-1.5 p-1 ${theme === 'fresh-white' ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/5'} rounded-xl border`}>
            <button
              onClick={() => onSelectTheme?.('dotori')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                theme === 'dotori'
                  ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-800 hover:bg-black/5'
              }`}
            >
              <Moon className="w-3 h-3 text-amber-300" />
              <span>도토리</span>
            </button>
            <button
              onClick={() => onSelectTheme?.('fresh-white')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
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

        {/* Item 3: 이용 약관 및 저작권 고지 */}
        <button
          onClick={() => {
            onClose();
            onOpenTerms();
          }}
          className={`w-full flex items-center justify-between px-3 py-2.5 text-xs ${
            theme === 'fresh-white' ? 'text-slate-800 hover:text-slate-900 hover:bg-slate-100' : 'text-gray-200 hover:text-white hover:bg-white/10'
          } rounded-xl transition group`}
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
            <span className="font-medium">{t.menuTerms}</span>
          </div>
        </button>

        {/* Item 4: 버그 리포팅 (Dotori Flow) */}
        <button
          onClick={() => handleExternalLink('https://dotori-flow.vercel.app/')}
          className={`w-full flex items-center justify-between px-3 py-2.5 text-xs ${
            theme === 'fresh-white' ? 'text-slate-800 hover:text-slate-900 hover:bg-slate-100' : 'text-gray-200 hover:text-white hover:bg-white/10'
          } rounded-xl transition group`}
        >
          <div className="flex items-center gap-2.5">
            <Bug className="w-4 h-4 text-amber-400 group-hover:scale-110 transition" />
            <span className="font-medium">{t.menuBugReport}</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-amber-400 transition" />
        </button>

        {/* Item 5: About (앱 정보) */}
        <button
          onClick={() => {
            onClose();
            onOpenAbout();
          }}
          className={`w-full flex items-center justify-between px-3 py-2.5 text-xs ${
            theme === 'fresh-white' ? 'text-slate-800 hover:text-slate-900 hover:bg-slate-100' : 'text-gray-200 hover:text-white hover:bg-white/10'
          } rounded-xl transition group`}
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition" />
            <span className="font-medium">{t.menuAbout}</span>
          </div>
        </button>

        <div className={`h-px ${theme === 'fresh-white' ? 'bg-slate-200' : 'bg-white/10'} my-1`}></div>

        {/* Item 6: 프로그램 닫기 */}
        <button
          onClick={handleExitApp}
          className="w-full flex items-center justify-between px-3 py-2.5 text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-500/15 rounded-xl transition group"
        >
          <div className="flex items-center gap-2.5">
            <LogOut className="w-4 h-4 text-rose-500 group-hover:scale-110 transition" />
            <span className="font-medium">{t.menuExit}</span>
          </div>
        </button>
      </div>
    </div>
  );
};

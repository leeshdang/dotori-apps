import React from 'react';
import { Globe, Heart, FileText, Bug, Info, X, ExternalLink, Palette, Moon, Sun } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onOpenTerms: () => void;
  onOpenAbout: () => void;
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  lang,
  onOpenTerms,
  onOpenAbout,
  theme = 'dotori',
  onSelectTheme,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];

  const handleExitApp = () => {
    if (window.confirm(t.exitConfirm)) {
      window.close();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs" 
        onClick={onClose} 
      />

      {/* Menu dropdown */}
      <div className={`absolute top-16 left-4 z-50 w-72 backdrop-blur-2xl rounded-2xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-150 ${
        theme === 'fresh-white'
          ? 'bg-white/95 border border-slate-200/90 text-slate-900 shadow-xl shadow-slate-300/40'
          : 'bg-[#12131D]/95 border border-white/15 text-gray-200'
      }`}>
        <div className={`px-3 py-2 border-b mb-1 ${theme === 'fresh-white' ? 'border-slate-200/80' : 'border-white/10'}`}>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className={`text-xs font-semibold ${theme === 'fresh-white' ? 'text-slate-700' : 'text-gray-300'}`}>Dotori Tools Ecosystem</span>
          </div>
        </div>

        {/* 1. dotoritools.com */}
        <a
          href="https://dotoritools.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition group ${
            theme === 'fresh-white' 
              ? 'text-slate-800 hover:text-indigo-600 hover:bg-slate-100' 
              : 'text-gray-200 hover:text-white hover:bg-white/10'
          }`}
          onClick={onClose}
        >
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition" />
            <span className="font-medium">dotoritools.com</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-indigo-400" />
        </a>

        {/* 2. celebmypet.com */}
        <a
          href="https://celebmypet.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition group ${
            theme === 'fresh-white' 
              ? 'text-slate-800 hover:text-pink-600 hover:bg-slate-100' 
              : 'text-gray-200 hover:text-white hover:bg-white/10'
          }`}
          onClick={onClose}
        >
          <div className="flex items-center gap-3">
            <Heart className="w-4 h-4 text-pink-400 group-hover:scale-110 transition" />
            <span className="font-medium">celebmypet.com</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-pink-400" />
        </a>

        <div className={`h-px my-1 ${theme === 'fresh-white' ? 'bg-slate-200/80' : 'bg-white/10'}`} />

        {/* 3. 테마 선택 (도토리 테마 vs Fresh white) */}
        <div className={`px-3 py-2 border-b ${theme === 'fresh-white' ? 'border-slate-200/80' : 'border-white/10'}`}>
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className={`flex items-center gap-1.5 ${theme === 'fresh-white' ? 'text-slate-700' : 'text-slate-300'}`}>
              <Palette className="w-3.5 h-3.5 text-pink-400" />
              테마 선택
            </span>
            <span className="text-[10px] text-pink-500 font-bold">
              {theme === 'fresh-white' ? 'Fresh white' : '도토리 테마'}
            </span>
          </div>
          <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${
            theme === 'fresh-white' ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/5'
          }`}>
            <button
              onClick={() => onSelectTheme?.('dotori')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                theme === 'dotori'
                  ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm font-bold'
                  : theme === 'fresh-white'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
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

        {/* 4. 이용 약관 및 저작권 고지 */}
        <button
          onClick={() => {
            onClose();
            onOpenTerms();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition text-left group ${
            theme === 'fresh-white'
              ? 'text-slate-800 hover:text-slate-950 hover:bg-slate-100'
              : 'text-gray-200 hover:text-white hover:bg-white/10'
          }`}
        >
          <FileText className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" />
          <span className="font-medium">{t.menuTerms}</span>
        </button>

        {/* 5. 버그 리포팅 (Dotori Flow) */}
        <a
          href="https://dotori-flow.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition group ${
            theme === 'fresh-white'
              ? 'text-slate-800 hover:text-rose-600 hover:bg-slate-100'
              : 'text-gray-200 hover:text-white hover:bg-white/10'
          }`}
          onClick={onClose}
        >
          <div className="flex items-center gap-3">
            <Bug className="w-4 h-4 text-rose-500 group-hover:scale-110 transition" />
            <span className="font-medium">{t.menuBug}</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-rose-400" />
        </a>

        {/* 6. About (앱 정보) */}
        <button
          onClick={() => {
            onClose();
            onOpenAbout();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition text-left group ${
            theme === 'fresh-white'
              ? 'text-slate-800 hover:text-sky-600 hover:bg-slate-100'
              : 'text-gray-200 hover:text-white hover:bg-white/10'
          }`}
        >
          <Info className="w-4 h-4 text-sky-500 group-hover:scale-110 transition" />
          <span className="font-medium">{t.menuAbout}</span>
        </button>

        <div className={`h-px my-1 ${theme === 'fresh-white' ? 'bg-slate-200/80' : 'bg-white/10'}`} />

        {/* 7. 프로그램 닫기 */}
        <button
          onClick={handleExitApp}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:text-red-600 hover:bg-red-500/10 transition text-left group"
        >
          <X className="w-4 h-4 text-red-500 group-hover:scale-110 transition" />
          <span className="font-medium">{t.menuExit}</span>
        </button>
      </div>
    </>
  );
};

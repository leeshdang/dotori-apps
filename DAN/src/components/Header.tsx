import React from 'react';
import { Menu, Globe2, Smartphone, Monitor, FileDown } from 'lucide-react';
import { AppStatus, Language, Theme } from '../types';
import { translations } from '../i18n/translations';

interface HeaderProps {
  theme: Theme;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onToggleMenu: () => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
  status: AppStatus;
  onSaveHwpx: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  lang,
  onLanguageChange,
  onToggleMenu,
  isPhoneFrame,
  onTogglePhoneFrame,
  status,
  onSaveHwpx,
}) => {
  const t = translations[lang];
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DAN-DEV_BUILD';
  const isLight = theme === 'fresh-white';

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

  return (
    <header
      className={`no-print h-16 px-4 flex items-center justify-between border-b shrink-0 z-30 select-none transition-colors duration-150 ${
        isLight
          ? 'bg-white/95 border-slate-200/90 shadow-sm text-slate-800'
          : 'border-white/10 bg-[#090A10]/90 backdrop-blur-xl text-white'
      }`}
    >
      {/* Left: Brand area */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMenu}
          className={`p-2.5 rounded-xl transition cursor-pointer ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700'
              : 'bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white'
          }`}
          title="Dotori Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Acorn Master Icon Badge */}
        <div className="relative p-0.5 rounded-xl bg-gradient-to-br from-pink-500 via-indigo-500 to-sky-400 shadow-sm shadow-pink-500/20 shrink-0">
          <div
            className={`w-9 h-9 rounded-[10px] flex items-center justify-center overflow-hidden ${
              isLight ? 'bg-white' : 'bg-[#12131D]'
            }`}
          >
            <img
              src="./icon.png"
              alt="Dotori All Note"
              className="w-7 h-7 object-contain drop-shadow"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
        </div>

        {/* Title & Badges */}
        <div className="flex items-center gap-2 min-w-0">
          <h1
            className={`text-base sm:text-lg font-bold truncate ${
              isLight
                ? 'text-slate-900'
                : 'bg-gradient-to-r from-white via-indigo-100 to-pink-200 bg-clip-text text-transparent'
            }`}
          >
            {t.appName}
          </h1>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${
              isLight
                ? 'bg-pink-50 text-pink-600 border-pink-200'
                : 'bg-pink-500/20 text-pink-300 border-pink-500/30'
            }`}
          >
            DAN
          </span>
          <span
            className={`font-mono text-[10px] px-2 py-0.5 rounded-full border hidden md:inline-block shrink-0 ${
              isLight
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
            }`}
          >
            {version}
          </span>
        </div>
      </div>

      {/* Right: Controls area */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Status Pill */}
        <div
          className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${
            isLight
              ? 'bg-slate-100 border-slate-200 text-slate-700'
              : 'bg-white/5 border-white/10 text-gray-300'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
          <span>{getStatusText()}</span>
        </div>

        {/* Multi-language Selector */}
        <div className="relative flex items-center">
          <Globe2
            className={`w-4 h-4 absolute left-2.5 pointer-events-none ${
              isLight ? 'text-slate-500' : 'text-gray-400'
            }`}
          />
          <select
            value={lang}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className={`pl-8 pr-3 py-1.5 text-xs font-medium rounded-xl cursor-pointer focus:outline-none focus:ring-1 focus:ring-pink-500/50 appearance-none transition border ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-200'
            }`}
          >
            <option value="ko" className={isLight ? 'bg-white text-slate-900' : 'bg-[#12131D] text-gray-200'}>
              한국어 (KO)
            </option>
            <option value="en" className={isLight ? 'bg-white text-slate-900' : 'bg-[#12131D] text-gray-200'}>
              English (EN)
            </option>
            <option value="ja" className={isLight ? 'bg-white text-slate-900' : 'bg-[#12131D] text-gray-200'}>
              日本語 (JA)
            </option>
            <option value="zh" className={isLight ? 'bg-white text-slate-900' : 'bg-[#12131D] text-gray-200'}>
              中文 (ZH)
            </option>
          </select>
        </div>

        {/* Smartphone Frame Toggle */}
        <button
          onClick={onTogglePhoneFrame}
          className={`p-2 rounded-xl border transition cursor-pointer ${
            isPhoneFrame
              ? 'bg-pink-500/20 border-pink-500/40 text-pink-500'
              : isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
          }`}
          title={isPhoneFrame ? t.wideViewToggle : t.phoneViewToggle}
        >
          {isPhoneFrame ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
        </button>

        {/* Primary CTA: Save HWPX */}
        <button
          onClick={onSaveHwpx}
          className="glow-btn flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-white cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>{t.saveHwpx}</span>
        </button>
      </div>
    </header>
  );
};

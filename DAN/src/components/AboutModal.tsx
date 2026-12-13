import React from 'react';
import { X, Cpu, Shield } from 'lucide-react';
import { Language, Theme } from '../types';
import { translations } from '../i18n/translations';

interface AboutModalProps {
  theme: Theme;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onOpenTerms: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  theme,
  isOpen,
  onClose,
  lang,
  onOpenTerms,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DAN-DEV_BUILD';
  const isLight = theme === 'fresh-white';

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col transition-colors duration-150 ${
          isLight
            ? 'bg-white border border-slate-200 text-slate-800 shadow-slate-300/50'
            : 'bg-[#12131D] border border-white/15 text-gray-200'
        }`}
      >
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition cursor-pointer ${
            isLight
              ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
              : 'text-gray-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative p-1 rounded-2xl bg-gradient-to-br from-pink-500 via-indigo-500 to-sky-400 shadow-xl shadow-pink-500/25 mb-3">
            <div
              className={`w-16 h-16 rounded-[14px] flex items-center justify-center overflow-hidden ${
                isLight ? 'bg-white' : 'bg-[#0A0A0F]'
              }`}
            >
              <img
                src="./icon.png"
                alt="Dotori All Note Icon"
                className="w-12 h-12 object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <h2 className={`text-2xl font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Dotori All Note
            </h2>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                isLight
                  ? 'bg-pink-50 text-pink-600 border-pink-200'
                  : 'bg-pink-500/20 text-pink-300 border-pink-500/30'
              }`}
            >
              DAN
            </span>
          </div>

          <div className="mt-1.5">
            <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-pink-500/15 text-pink-500 font-bold border border-pink-500/30">
              v{version}
            </span>
          </div>

          <p className={`text-xs mt-2 font-medium ${isLight ? 'text-slate-600' : 'text-indigo-200/80'}`}>
            {t.appSubtitle}
          </p>
        </div>

        <div
          className={`space-y-3 rounded-2xl p-4 text-xs leading-relaxed mb-6 border ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-700'
              : 'bg-white/5 border-white/10 text-gray-300'
          }`}
        >
          <p>{t.aboutDesc}</p>

          <div
            className={`p-2.5 rounded-xl border text-[11px] leading-snug ${
              isLight
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
            }`}
          >
            본 제품은 한글과컴퓨터의 한/글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다.
            Dotori All Note는 (주)한글과컴퓨터와 무관한 독립 소프트웨어입니다.
          </div>

          <div
            className={`pt-2 border-t flex items-center gap-2 font-medium ${
              isLight ? 'border-slate-200 text-indigo-700' : 'border-white/10 text-indigo-300'
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0 text-pink-500" />
            <span>{t.engineNote}</span>
          </div>

          <div className={`flex items-center justify-between pt-1 ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
            <span className="font-semibold">{t.developer}</span>
            <span className="text-[11px] text-slate-400">© 2026 Dotori Tools</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            onClick={() => {
              onClose();
              onOpenTerms();
            }}
            className={`flex items-center gap-1.5 text-xs font-medium transition cursor-pointer ${
              isLight ? 'text-slate-600 hover:text-indigo-600' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t.menuTerms}</span>
          </button>

          <button
            onClick={onClose}
            className="glow-btn px-5 py-2 rounded-xl text-xs font-bold text-white transition cursor-pointer"
          >
            {t.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};

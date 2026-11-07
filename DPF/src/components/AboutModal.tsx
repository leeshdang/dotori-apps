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
import { Info, X, Mail, ShieldCheck, Heart } from 'lucide-react';
import { Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  theme: AppTheme;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  lang,
  theme,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DPF-20261107_2100';
  const isLight = theme === 'fresh-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl relative border ${
        isLight
          ? 'bg-white border-slate-200 text-slate-800 shadow-xl'
          : 'bg-[#12131D] border-white/10 text-gray-200'
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-lg transition cursor-pointer ${
            isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-gray-400'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-1 rounded-2xl bg-gradient-to-tr from-pink-500 via-indigo-500 to-sky-500 mb-3 shadow-lg shadow-pink-500/20">
            <div className={`p-3 rounded-xl ${isLight ? 'bg-white' : 'bg-[#0A0A0F]'}`}>
              <img 
                src="./icon.png" 
                alt="Dotori Icon" 
                className="w-12 h-12 object-contain" 
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
            </div>
          </div>

          <h2 className="text-xl font-bold flex items-center gap-2">
            <span>Dotori PDF Studio</span>
            <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              DPF
            </span>
          </h2>

          <p className="text-xs text-pink-500 font-semibold mt-1">
            {t.aboutAppDesc}
          </p>

          <div className={`mt-2 font-mono text-xs px-3 py-1 rounded-full border ${
            isLight ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-400'
          }`}>
            {version}
          </div>
        </div>

        <div className={`space-y-2.5 text-xs p-4 rounded-xl border mb-6 ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-300'
        }`}>
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="font-semibold text-indigo-400">{t.developer}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.licenseNotice}</span>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-400 shrink-0" />
            <span>{t.engineInfo}</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 shadow-md shadow-pink-500/20 transition cursor-pointer"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
};


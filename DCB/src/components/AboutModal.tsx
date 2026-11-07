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
import { X, Sparkles, CheckCircle2, ShieldCheck, Mail } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  version: string;
  lang: Language;
  onOpenTerms: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  version,
  lang,
  onOpenTerms
}) => {
  if (!isOpen) return null;
  const t = translations[lang] || translations.ko;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-20 bg-gradient-to-r from-pink-500/20 via-indigo-500/20 to-sky-500/20 blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* App Branding */}
        <div className="flex flex-col items-center text-center pt-2">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-500 shadow-xl shadow-pink-500/25 mb-3">
            <img src="/icon.png" alt="Dotori Logo" className="w-12 h-12 object-contain" />
          </div>

          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>Dotori Clip Board</span>
            <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-pink-500/20 text-pink-400 font-bold border border-pink-500/30">
              DCB
            </span>
          </h2>

          <div className="mt-2 font-mono text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold">
            v{version}
          </div>

          <p className="mt-4 text-xs text-slate-300 leading-relaxed px-2">
            {t.aboutDesc}
          </p>
        </div>

        {/* Feature List */}
        <div className="mt-5 space-y-2 bg-[#0A0A0F]/60 p-4 rounded-2xl border border-white/5">
          <div className="flex items-start gap-2.5 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
            <span>{t.aboutFeature1}</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <span>{t.aboutFeature2}</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{t.aboutFeature3}</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span>{t.aboutFeature4}</span>
          </div>
        </div>

        {/* Developer Info (Mandatory) */}
        <div className="mt-4 flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-pink-400" />
            <span className="font-semibold text-white">{t.aboutDeveloper}</span>
          </div>
          <span className="text-[11px] text-slate-400">Dotori Tools Family</span>
        </div>

        {/* Footer actions */}
        <div className="mt-5 flex items-center justify-between pt-3 border-t border-white/10">
          <button
            onClick={() => {
              onClose();
              onOpenTerms();
            }}
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 transition underline-offset-4 hover:underline"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t.aboutCheckTerms}</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition"
          >
            {t.closeModal}
          </button>
        </div>
      </div>
    </div>
  );
};

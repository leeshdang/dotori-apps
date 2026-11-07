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
import { ShieldCheck, X } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface TermsModalProps {
  isOpen: boolean;
  isFirstLaunch: boolean;
  onAgree: () => void;
  onClose: () => void;
  lang: Language;
}

export const TermsModal: React.FC<TermsModalProps> = ({
  isOpen,
  isFirstLaunch,
  onAgree,
  onClose,
  lang
}) => {
  if (!isOpen) return null;
  const t = translations[lang] || translations.ko;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={() => {
        if (!isFirstLaunch) onClose();
      }}
    >
      <div
        className="relative w-full max-w-xl bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-24 bg-gradient-to-r from-pink-500/20 via-indigo-500/20 to-sky-500/20 blur-2xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{t.termsTitle}</h2>
              <p className="text-xs text-slate-400">Dotori Tools Unified Policy</p>
            </div>
          </div>

          {!isFirstLaunch && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Notice Content (Scrollable) */}
        <div className="my-5 max-h-[50vh] overflow-y-auto pr-2 text-xs leading-relaxed text-slate-300 font-sans whitespace-pre-wrap bg-[#0A0A0F]/60 p-4 rounded-2xl border border-white/5">
          {t.termsNoticeText}
        </div>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-end gap-3">
          {isFirstLaunch ? (
            <button
              onClick={onAgree}
              className="w-full dotori-btn-primary py-3 rounded-2xl text-sm font-bold shadow-lg shadow-pink-500/20"
            >
              {t.termsAgreeBtn}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition"
            >
              {t.termsCloseBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

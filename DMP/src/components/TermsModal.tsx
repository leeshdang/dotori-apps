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
import { ShieldCheck } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface TermsModalProps {
  isOpen: boolean;
  isFirstLaunch?: boolean;
  t: Translations;
  onAgree: () => void;
  onDisagree?: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({
  isOpen,
  isFirstLaunch = false,
  t,
  onAgree,
  onDisagree,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{t.termsTitle}</h2>
            <p className="text-xs text-emerald-400 font-medium">안전하고 투명한 도토리 패밀리 원칙</p>
          </div>
        </div>

        <div className="bg-black/50 border border-white/10 rounded-2xl p-4 text-xs text-gray-300 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-line custom-scrollbar">
          {t.termsContent}
        </div>

        <div className="flex items-center gap-3 justify-end pt-2">
          {isFirstLaunch && onDisagree && (
            <button
              onClick={onDisagree}
              className="px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-gray-300 text-xs font-semibold transition"
            >
              {t.termsDisagree}
            </button>
          )}
          <button
            onClick={onAgree}
            className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-pink-500/25 transition"
          >
            {t.termsAgree}
          </button>
        </div>
      </div>
    </div>
  );
};

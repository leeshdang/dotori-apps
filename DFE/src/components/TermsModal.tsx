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
import { ShieldCheck, Check, X, AlertCircle } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface TermsModalProps {
  isOpen: boolean;
  isFirstLaunch: boolean;
  onClose: () => void;
  onAgree: () => void;
  t: Translations;
}

export const TermsModal: React.FC<TermsModalProps> = ({
  isOpen,
  isFirstLaunch,
  onClose,
  onAgree,
  t
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={isFirstLaunch ? undefined : onClose}
    >
      <div
        className="bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-pink-500/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">{t.termsTitle}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{t.termsNoticeHeader}</p>
            </div>
          </div>
          {!isFirstLaunch && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content Box */}
        <div className="mt-5 overflow-y-auto pr-2 text-sm text-gray-300 leading-relaxed font-sans space-y-4 bg-[#0A0A0F]/70 border border-white/10 rounded-2xl p-5 select-text">
          <div className="flex items-start gap-3 p-3 bg-pink-500/10 border border-pink-500/20 rounded-xl text-pink-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Dotori Tools는 일체의 개인정보 및 사용 통계(Usage Data)를 수집하거나 외부에 전송하지 않는 100% 프라이버시 보호 앱입니다.</span>
          </div>

          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-gray-300 leading-relaxed">
            {t.termsContent}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-end gap-3">
          {isFirstLaunch ? (
            <button
              onClick={onAgree}
              className="w-full dotori-btn-primary py-3 rounded-2xl font-bold flex items-center justify-center gap-2 text-sm"
            >
              <Check className="w-4 h-4" />
              {t.agreeAndContinue}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-2xl text-sm transition"
            >
              {t.close}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

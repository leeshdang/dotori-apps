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
import { ShieldCheck, X, Check } from 'lucide-react';
import { Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  theme: AppTheme;
  isFirstRun?: boolean;
}

export const TermsModal: React.FC<TermsModalProps> = ({
  isOpen,
  onClose,
  lang,
  theme,
  isFirstRun = false,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const handleAgree = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-lg rounded-2xl p-6 shadow-2xl relative border ${
        isLight
          ? 'bg-white border-slate-200 text-slate-800 shadow-xl'
          : 'bg-[#12131D] border-white/10 text-gray-200'
      }`}>
        {!isFirstRun && (
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 p-1.5 rounded-lg transition ${
              isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-gray-400'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-emerald-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">{t.termsHeader}</h2>
            <p className="text-xs text-emerald-400 font-medium">Strict Zero Data Collection Guarantee</p>
          </div>
        </div>

        <div className={`space-y-3 text-sm leading-relaxed mb-6 p-4 rounded-xl border ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-300'
        }`}>
          <p className="font-semibold text-pink-500">{t.termsBody1}</p>
          <p>{t.termsBody2}</p>
          <p className="font-medium">{t.termsBody3}</p>
          <div className="pt-2 border-t border-dashed border-gray-400/20 text-xs text-gray-400 space-y-1">
            <div>• 개인정보 수집 및 문서 서버 업로드: 0건 (Strict Zero Data Collection)</div>
            <div>• PDF 편집·변환·암호화·삭제 처리: 100% 사용자 PC 로컬 메모리 연산</div>
            <div>• 네트워크 예외 안내: OCR 최초 실행 시 공개 Tesseract 언어 모델(.traineddata) 1회 다운로드 및 사용자가 직접 클릭한 클라우드 공유 링크 외 외부 연결 없음</div>
            <div>• 라이선스: Apache-2.0 (제3자 MIT / Apache-2.0 / ISC / 0BSD 고지는 About 및 NOTICE 참고)</div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {isFirstRun ? (
            <button
              onClick={handleAgree}
              className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-bold text-white bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-500 hover:opacity-95 shadow-lg shadow-pink-500/25 transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{t.termsAgreeBtn}</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                isLight ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' : 'bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              {t.close}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};


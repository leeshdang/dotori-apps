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

import React, { useState } from 'react';
import { ShieldCheck, Check, Cpu, Scale, Lock, AlertCircle, X } from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language, Theme } from '../types';

interface LegalNoticeModalProps {
  lang: Language;
  theme: Theme;
  isFirstLaunch: boolean;
  onAgree: () => void;
  onClose?: () => void;
}

export const LegalNoticeModal: React.FC<LegalNoticeModalProps> = ({
  lang,
  theme,
  isFirstLaunch,
  onAgree,
  onClose,
}) => {
  const [agreed, setAgreed] = useState(false);
  const t = translations[lang] || translations.ko;
  const isLight = theme === 'fresh-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto custom-scrollbar ${
          isLight
            ? 'bg-white text-slate-800 border border-slate-200'
            : 'bg-[#12131D] text-gray-200 border border-white/15'
        }`}
      >
        {/* Top Header */}
        <div className={`flex items-center justify-between pb-3 border-b ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`text-base sm:text-lg font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Dotori Image Converter (DIC) {t.termsModalTitle}
                </h2>
                {isFirstLaunch && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500 text-white animate-pulse">
                    최초 실행 필수 확인
                  </span>
                )}
              </div>
              <p className={`text-xs font-medium mt-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                100% 로컬 무손실 이미지 변환, 개인정보 완전 미수집 원칙 및 법적 고지
              </p>
            </div>
          </div>
          {!isFirstLaunch && onClose && (
            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition-all ${
                isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-gray-400'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Legal Sections */}
        <div className="space-y-4 text-xs leading-relaxed">
          {/* Section 1: 개인정보 및 이용 데이터 완전 미수집 원칙 */}
          <div className={`p-4 rounded-2xl border flex flex-col gap-2 ${
            isLight ? 'bg-emerald-50/70 border-emerald-200' : 'bg-emerald-950/20 border-emerald-500/30'
          }`}>
            <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
              <Lock className="w-4 h-4" />
              <span>1. {t.zeroDataNotice}</span>
            </div>
            <p className={isLight ? 'text-slate-700' : 'text-gray-300'}>
              {t.zeroDataDesc}
            </p>
            <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
              - Dotoritools의 모든 애플리케이션은 사용자의 사진, 변환된 파일, 사용 통계(Usage telemetry), 식별값 등을 어떠한 외부 서버로도 전송하지 않습니다.
              <br />
              - 백도어, 악성코드, 광고 유도, 타 프로그램 설치 유도 요소가 일체 포함되어 있지 않으며, 순수 로컬 오프라인(Zero Network Transmission)으로 안전하게 작동합니다.
            </p>
          </div>

          {/* Section 2: 1:1 무손실 & 해상도 보존 원칙 */}
          <div className={`p-4 rounded-2xl border flex flex-col gap-2 ${
            isLight ? 'bg-indigo-50/70 border-indigo-200' : 'bg-indigo-950/20 border-indigo-500/30'
          }`}>
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
              <Cpu className="w-4 h-4" />
              <span>2. 원본 해상도 및 픽셀 품질 보존 원칙</span>
            </div>
            <p className={isLight ? 'text-slate-700' : 'text-gray-300'}>
              - 본 소프트웨어는 원본 이미지의 픽셀 해상도(가로×세로)를 1:1 오차 없이 그대로 유지하며 변환합니다.
              <br />
              - PNG 변환 시 100% 무손실(Lossless), JPG 변환 시 최고품질(Quality 1.0) 인코딩을 적용하여 불필요한 화질 열화를 원천 차단합니다.
            </p>
          </div>

          {/* Section 3: 저작권 및 라이선스 */}
          <div className={`p-4 rounded-2xl border flex flex-col gap-2 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
          }`}>
            <div className="flex items-center gap-2 text-pink-500 font-bold text-sm">
              <Scale className="w-4 h-4" />
              <span>3. 저작권, 면책 조항 및 라이선스 (Apache 2.0)</span>
            </div>
            <p className={isLight ? 'text-slate-600' : 'text-gray-400'}>
              - 본 소프트웨어의 명칭, 로고, 디자인 및 고유 코드는 Dotori Tools (개발자: leeshdang@gmail.com)에 저작권이 있습니다.
              <br />
              - 본 소프트웨어는 상업적/비상업적 목적으로 자유롭게 무료로 사용하실 수 있습니다. 단, 사용자가 변환하는 개별 이미지 원본의 저작권 및 초상권에 대한 법적 책임은 전적으로 사용자 본인에게 있습니다.
            </p>
          </div>
        </div>

        {/* Checkbox for Agreement (First Launch) */}
        {isFirstLaunch ? (
          <div className="pt-2 flex flex-col gap-3">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div
                onClick={() => setAgreed(!agreed)}
                className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all ${
                  agreed
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-md shadow-pink-500/30'
                    : isLight
                    ? 'border-2 border-slate-300 bg-white'
                    : 'border-2 border-white/30 bg-black/40'
                }`}
              >
                {agreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-gray-200'}`}>
                위 개인정보 완전 미수집 원칙 및 이용 약관에 동의합니다.
              </span>
            </label>

            <button
              disabled={!agreed}
              onClick={onAgree}
              className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 shadow-xl flex items-center justify-center gap-2 ${
                agreed
                  ? 'bg-gradient-to-r from-pink-500 via-indigo-600 to-sky-500 text-white hover:opacity-95 shadow-pink-500/25 active:scale-[0.99]'
                  : isLight
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-white/10 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              {t.termsAgreeBtn}
            </button>
          </div>
        ) : (
          <div className="pt-2 flex justify-end">
            <button
              onClick={onClose}
              className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all ${
                isLight ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-white/15 text-white hover:bg-white/20'
              }`}
            >
              {t.close}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


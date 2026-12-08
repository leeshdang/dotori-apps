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
import { X, Sparkles, Mail, CheckCircle } from 'lucide-react';
import { Translations } from '../i18n/translations';
import versionInfo from '../version.json';

interface AboutModalProps {
  isOpen: boolean;
  t: Translations;
  onClose: () => void;
  onOpenTerms: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  t,
  onClose,
  onOpenTerms,
}) => {
  if (!isOpen) return null;

  const appVersion = (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : versionInfo.version) || 'DMP-DEV';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl flex flex-col gap-5 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center gap-3 pt-2">
          <div className="w-20 h-20 rounded-2xl p-1 bg-gradient-to-tr from-pink-500 via-indigo-500 to-sky-400 shadow-xl shadow-pink-500/25">
            <div className="w-full h-full rounded-xl bg-[#0e0f18] flex items-center justify-center overflow-hidden">
              <img src="./icon.png" alt="Dotori Icon" className="w-14 h-14 object-contain" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-xl font-extrabold text-white">{t.appName}</h2>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {t.appTag}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">{t.appSub}</p>
          </div>

          <div className="px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/30 text-pink-300 font-mono text-xs font-bold">
            v{appVersion}
          </div>
        </div>

        <p className="text-xs text-gray-300 leading-relaxed text-center px-2">
          {t.aboutDescription}
        </p>

        <div className="bg-black/40 border border-white/10 rounded-2xl p-3.5 flex flex-col gap-2 text-xs">
          <div className="flex items-center gap-2 text-gray-300">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>실시간 10밴드 EQ & 프리셋 사운드 엔진</span>
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>윈도우 트레이 최소화 & 모바일 화면 꺼짐 백그라운드 재생</span>
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>맞춤형 플레이리스트 저장/내보내기 & 실시간 가사 지원</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-400 border-t border-white/10 pt-3">
          <div className="flex items-center gap-1.5 font-medium text-gray-300">
            <Mail className="w-3.5 h-3.5 text-pink-400" />
            <span>{t.developer}</span>
          </div>
          <button
            onClick={() => {
              onClose();
              onOpenTerms();
            }}
            className="text-pink-400 hover:text-pink-300 underline font-semibold transition"
          >
            약관 보기
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
        >
          확인
        </button>
      </div>
    </div>
  );
};

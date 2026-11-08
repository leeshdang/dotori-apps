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
import {
  Image as ImageIcon,
  X,
  ExternalLink,
  ShieldCheck,
  Zap,
  Globe,
  Sparkles,
  FileCheck,
  Mail,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language, Theme } from '../types';

interface AboutModalProps {
  lang: Language;
  theme: Theme;
  onClose: () => void;
  onOpenLegal: () => void;
}

declare const __APP_VERSION__: string;

export const AboutModal: React.FC<AboutModalProps> = ({ lang, theme, onClose, onOpenLegal }) => {
  const t = translations[lang] || translations.ko;
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DIC-20261108_1730';
  const isLight = theme === 'fresh-white';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-150">
      <div
        className={`relative w-full max-w-md rounded-3xl p-6 flex flex-col gap-5 shadow-2xl ${
          isLight
            ? 'bg-white text-slate-800 border border-slate-200'
            : 'bg-[#12131D] text-gray-200 border border-white/15'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between pb-3 border-b ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center overflow-hidden">
              <img
                src="/icon.png"
                alt="Dotori"
                className="w-full h-full object-cover rounded-[14px]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <ImageIcon className="w-5 h-5 text-white absolute inset-0 m-auto pointer-events-none opacity-40" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-gradient-to-r from-pink-500 to-indigo-600 text-white">
                  DIC
                </span>
                <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Dotori Image Converter</h3>
              </div>
              <span className="text-[11px] text-pink-500 font-mono font-bold tracking-tight">
                {appVersion}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-all ${
              isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-gray-400'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Core Features */}
        <div className="space-y-2.5 text-xs">
          <div className={`p-3 rounded-2xl flex items-start gap-3 ${isLight ? 'bg-slate-50 border border-slate-100' : 'bg-white/5 border border-white/5'}`}>
            <Sparkles className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
            <div>
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>100% 원본 해상도 & 품질 보존:</strong>
              <p className={isLight ? 'text-slate-600' : 'text-gray-400'}>
                가로×세로 픽셀을 1:1 그대로 유지하며 무손실 PNG 및 최고품질 100% JPG로 완벽 변환합니다.
              </p>
            </div>
          </div>

          <div className={`p-3 rounded-2xl flex items-start gap-3 ${isLight ? 'bg-slate-50 border border-slate-100' : 'bg-white/5 border border-white/5'}`}>
            <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>WebP, AVIF, HEIC, SVG 지원:</strong>
              <p className={isLight ? 'text-slate-600' : 'text-gray-400'}>
                일반 뷰어나 포토샵에서 열리지 않는 특수 웹 포맷들을 일괄 드래그 앤 드롭으로 즉시 해결합니다.
              </p>
            </div>
          </div>

          <div className={`p-3 rounded-2xl flex items-start gap-3 ${isLight ? 'bg-slate-50 border border-slate-100' : 'bg-white/5 border border-white/5'}`}>
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>100% 로컬 프라이버시 (Zero Data):</strong>
              <p className={isLight ? 'text-slate-600' : 'text-gray-400'}>
                파일을 외부 서버로 전송하지 않으며, 모든 변환은 PC 내부에서 0.1초 만에 안전하게 실행됩니다.
              </p>
            </div>
          </div>
        </div>

        {/* Developer & Legal Links */}
        <div className={`pt-3 border-t flex flex-col gap-2.5 text-xs ${isLight ? 'border-slate-200 text-slate-600' : 'border-white/10 text-gray-400'}`}>
          <div className="flex items-center justify-between font-medium">
            <span className="flex items-center gap-1.5 font-bold text-pink-500">
              <Mail className="w-3.5 h-3.5" />
              개발자 : leeshdang@gmail.com
            </span>
            <button
              onClick={() => {
                onClose();
                onOpenLegal();
              }}
              className="text-indigo-500 hover:underline flex items-center gap-1 text-[11px]"
            >
              <FileCheck className="w-3.5 h-3.5" />
              {t.termsAndCopyright}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-gray-500">{t.allRightsReserved}</span>
            <a
              href="https://dotoritools.com"
              target="_blank"
              rel="noreferrer"
              className="text-pink-500 hover:underline flex items-center gap-1"
            >
              <Globe className="w-3 h-3" />
              dotoritools.com
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};


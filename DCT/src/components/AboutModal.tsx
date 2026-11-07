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
  Camera,
  X,
  ExternalLink,
  ShieldCheck,
  Zap,
  Globe,
  Sparkles,
  Lock,
  Layers,
  Crop,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language } from '../types';

interface AboutModalProps {
  lang: Language;
  onClose: () => void;
  onOpenLegal: () => void;
}

declare const __APP_VERSION__: string;

export const AboutModal: React.FC<AboutModalProps> = ({ lang, onClose, onOpenLegal }) => {
  const t = translations[lang] || translations.ko;
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DCT-20261026_2210';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-150">
      <div className="relative w-full max-w-md rounded-3xl bg-[#12131D] border border-white/15 p-6 flex flex-col gap-5 text-gray-200 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center overflow-hidden">
              <img
                src="/icon.png"
                alt="Dotori"
                className="w-full h-full object-cover rounded-[14px]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <Camera className="w-5 h-5 text-white absolute inset-0 m-auto pointer-events-none opacity-40" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-pink-500 text-white">
                  DCT
                </span>
                <h3 className="text-base font-bold text-white">Dotori Capture</h3>
              </div>
              <span className="text-[10px] text-pink-400 font-mono font-bold tracking-tight">
                {appVersion}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <div className="text-xs text-gray-300 leading-relaxed space-y-2">
          <p>
            <strong className="text-white">Dotori Capture (DCT)</strong>는 Dotori Tools 패밀리의
            차세대 스마트 화면 캡처 및 이미지 에디터 솔루션입니다.
          </p>
          <p className="text-gray-400">
            초고화질 무손실 전체/영역/창 캡처, 원클릭 클립보드 복사, 도형·화살표·텍스트 주석, 개인정보 가림용 모자이크/블러, 매뉴얼용 스텝 번호 마커(①, ②, ③) 및 다단계 Undo/Redo를 완벽하게 지원합니다.
          </p>
        </div>

        {/* Feature Badges */}
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <Zap className="w-4 h-4 text-pink-400 shrink-0" />
            <span>원클릭 클립보드 복사</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <Crop className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>영역 드래그 정밀 스닙</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>모자이크·도형·스텝 마커</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>100% 로컬 프라이버시</span>
          </div>
        </div>

        {/* External Links */}
        <div className="space-y-1.5 pt-2 border-t border-white/10 text-xs">
          <a
            href="https://dotoritools.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 transition"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-pink-400" />
              <span>Dotoritools.com 공식 포털</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
          </a>

          <button
            onClick={() => {
              onClose();
              onOpenLegal();
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{t.termsTitle} 확인</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>

        {/* Developer Info Footer */}
        <div className="text-center text-xs text-gray-300 pt-1 space-y-1">
          <div className="font-semibold text-white">
            개발자 : <a href="mailto:leeshdang@gmail.com" className="text-indigo-400 hover:underline">leeshdang@gmail.com</a>
          </div>
          <div className="text-[10px] text-gray-500">
            © 2026 Dotori Tools. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
};

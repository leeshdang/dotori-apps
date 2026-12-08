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
import { X, ExternalLink, Globe, Sparkles, ShieldCheck, Heart } from 'lucide-react';

declare const __APP_VERSION__: string | undefined;

interface AboutModalProps {
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
  // Build timestamp injected automatically at build time in format DIV-YYYYMMDD_HHMM
  const buildDateStr = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DIV-DEV_BUILD';

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-neutral-100 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800 bg-neutral-950/70">
          <div className="flex items-center gap-2.5">
            <img src="./icon.png" alt="Dotori Icon" className="w-6 h-6 rounded shadow" onError={(e) => { (e.target as HTMLImageElement).src = './favicon.png'; }} />
            <span className="font-semibold text-sm tracking-tight text-white">Dotori Image Viewer 정보</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs text-neutral-300">
          {/* Logo & Hero */}
          <div className="flex flex-col items-center text-center pb-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-neutral-800 to-neutral-950 border border-neutral-700/60 p-2.5 flex items-center justify-center shadow-lg mb-3">
              <img src="./icon.png" alt="Dotori App" className="w-full h-full object-contain" onError={(e) => { (e.target as HTMLImageElement).src = './favicon.png'; }} />
            </div>
            <h2 className="text-base font-bold text-white tracking-tight">도토리 이미지 뷰어 (Dotori IV)</h2>
            <p className="text-neutral-400 text-[11px] mt-0.5">초경량 초고속 차세대 이미지 뷰어 & 미디어 프로세서</p>
            
            <div className="mt-3 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono text-[11px] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              <span>버전: {buildDateStr}</span>
            </div>
          </div>

          {/* Links Section */}
          <div className="space-y-2 pt-2 border-t border-neutral-800">
            <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2">공식 사이트 및 서비스</div>

            {/* CelebMyPet Link */}
            <a
              href="https://celebmypet.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 hover:border-pink-500/40 hover:bg-neutral-800/50 transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400 group-hover:scale-105 transition-transform">
                  <Heart className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-neutral-100 font-semibold group-hover:text-pink-300 transition-colors">celebmypet.com</div>
                  <div className="text-[10px] text-neutral-400">셀럽마이펫 공식 웹사이트 방문하기</div>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-pink-400 transition-colors" />
            </a>

            {/* DotoriTools Link */}
            <a
              href="https://dotoritools.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 hover:border-amber-500/40 hover:bg-neutral-800/50 transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-neutral-100 font-semibold group-hover:text-amber-300 transition-colors">dotoritools.com</div>
                  <div className="text-[10px] text-neutral-400">도토리 툴즈 유틸리티 및 웹 서비스 모음</div>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-amber-400 transition-colors" />
            </a>
          </div>

          {/* Specifications */}
          <div className="p-3 rounded-xl bg-neutral-950/40 border border-neutral-800/70 space-y-1 text-[11px] text-neutral-400">
            <div className="flex items-center justify-between">
              <span>엔진 플랫폼</span>
              <span className="text-neutral-200 font-medium">Web Canvas 2D + C# .NET 9 WPF Dual Engine</span>
            </div>
            <div className="flex items-center justify-between">
              <span>라이선스</span>
              <span className="text-emerald-400 flex items-center gap-1 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> 특허/라이선스 프리 (안심 배포 가능)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>지원 포맷</span>
              <span className="text-neutral-200">JPEG, PNG, WebP, GIF, BMP, SVG, AVIF, ICO</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-neutral-800 bg-neutral-950 flex items-center justify-between text-[11px] text-neutral-500">
          <span>© Dotori Tools & CelebMyPet. All rights reserved.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-medium transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

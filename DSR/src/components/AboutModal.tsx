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
  Video,
  X,
  ExternalLink,
  ShieldCheck,
  Zap,
  Globe,
  Sparkles,
  Heart,
} from 'lucide-react';

interface AboutModalProps {
  onClose: () => void;
  onOpenLegal: () => void;
}

declare const __APP_VERSION__: string;

export const AboutModal: React.FC<AboutModalProps> = ({ onClose, onOpenLegal }) => {
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DSR-20261022_2000';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-3xl glass-panel border border-white/15 p-6 flex flex-col gap-5 text-gray-200 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center overflow-hidden">
              <img
                src="/icon.png"
                alt="Dotori"
                className="w-full h-full object-cover rounded-[14px]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <Video className="w-5 h-5 text-white absolute inset-0 m-auto pointer-events-none opacity-40" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Dotori Screen Recorder</h3>
              <span className="text-[10px] text-pink-400 font-mono font-bold">{appVersion}</span>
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
            <strong className="text-white">Dotori Screen Recorder (DSR)</strong>는 Dotori tools 패밀리의
            차세대 스마트 스크린 레코더 앱입니다.
          </p>
          <p className="text-gray-400">
            렉 없는 4K 60fps/120fps 무손실 화면 녹화, 화면 원하는 영역 드래그 즉석 지정, 3초 원클릭 GIF 움짤 변환,
            웹캠 둥근 원형 오버레이(PIP) 및 실시간 크로마키 배경 투명화 기능을 완벽하게 지원합니다.
          </p>
        </div>

        {/* Feature badges */}
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <Zap className="w-4 h-4 text-pink-400" />
            <span>4K 60/120fps 무손실</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>3초 원클릭 GIF 추출</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>오픈소스 라이선스</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
            <Heart className="w-4 h-4 text-purple-400" />
            <span>100% 로컬 프라이버시</span>
          </div>
        </div>

        {/* Family links */}
        <div className="space-y-1.5 pt-2 border-t border-white/10 text-xs">
          <a
            href="https://dotoritools.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 transition"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-pink-400" />
              <span>Dotoritools.com 공식 사이트</span>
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
              <span>오픈소스 라이선스 공지 확인</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Footer */}
        <div className="text-center text-[11px] text-gray-400 pt-1 space-y-1">
          <div>개발자 문의: <a href="mailto:leeshdang@gmail.com" className="text-indigo-400 hover:underline">leeshdang@gmail.com</a></div>
          <div className="text-[10px] text-gray-500">© 2026 Dotori Tools. All rights reserved.</div>
        </div>
      </div>
    </div>
  );
};

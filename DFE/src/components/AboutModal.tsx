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
import { X, ExternalLink, ShieldCheck, Mail, Cpu, FolderCheck, Sparkles } from 'lucide-react';
import { APP_VERSION } from '../utils/version';
import { Translations } from '../i18n/translations';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTerms: () => void;
  t: Translations;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  onOpenTerms,
  t
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand & App Info */}
        <div className="flex flex-col items-center text-center mt-2">
          <div className="w-20 h-20 rounded-3xl p-1 bg-gradient-to-tr from-pink-500 via-indigo-500 to-cyan-400 shadow-xl shadow-pink-500/25 mb-4">
            <img
              src="/icon.png"
              alt="Dotori File Explorer Logo"
              className="w-full h-full object-contain rounded-2xl bg-[#0A0A0F]"
            />
          </div>

          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-bold text-white tracking-tight">{t.appName}</h2>
            <span className="px-2 py-0.5 text-xs font-bold font-mono rounded-md bg-pink-500/20 text-pink-400 border border-pink-500/30">
              {t.badge}
            </span>
          </div>

          {/* Version badge */}
          <div className="mt-1 mb-4 flex items-center gap-2">
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/25 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              v{APP_VERSION}
            </span>
          </div>

          <p className="text-sm text-gray-300 leading-relaxed max-w-md px-2">
            {t.featuresSummary}
          </p>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-2 gap-2.5 my-5 text-xs">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <FolderCheck className="w-4 h-4 text-pink-400 shrink-0" />
            <span className="text-gray-200">100% 동일 중복 파일 정리</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="text-gray-200">대량 일괄 이름변경 & Undo</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="text-gray-200">PDF·영상·오디오·코드 즉시 뷰</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-gray-200">폴더 용량 시각화 & 완전 삭제</span>
          </div>
        </div>

        {/* Developer Contact Mandatory Standard */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs text-gray-300">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-pink-400" />
            <span className="font-semibold">{t.developer}</span>
          </div>
          <a
            href="mailto:leeshdang@gmail.com"
            className="text-pink-400 hover:text-pink-300 hover:underline"
          >
            문의하기
          </a>
        </div>

        {/* Footer actions */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onOpenTerms();
            }}
            className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition underline-offset-4 hover:underline"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {t.viewTerms}
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-2xl text-xs transition"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

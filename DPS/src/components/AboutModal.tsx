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
import { X, Mail, ShieldCheck, Heart, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';

const THIRD_PARTY_NOTICES = [
  { name: 'pdf-lib (v1.17.1)', license: 'MIT', holder: 'Copyright (c) 2019 Andrew Dillon' },
  { name: 'PDF.js / pdfjs-dist (v4.10.38)', license: 'Apache-2.0', holder: 'Copyright 2026 Mozilla Foundation' },
  { name: 'JSZip (v3.10.2)', license: 'MIT (MIT OR GPL-3.0-or-later)', holder: 'Copyright (c) 2009-2016 Stuart Knightley et al.' },
  { name: 'docx (v9.15.4) + fflate (v0.8.3)', license: 'MIT', holder: 'Copyright (c) 2016 Dolan / Arjun Barrett' },
  { name: 'SheetJS / xlsx (v0.18.5)', license: 'Apache-2.0', holder: 'Copyright (C) 2012-present SheetJS LLC' },
  { name: 'Tesseract.js & core (v7.0.0)', license: 'Apache-2.0', holder: 'Tesseract.js Contributors / Tesseract OCR Authors' },
  { name: '@pdfsmaller/pdf-encrypt-lite (v1.2.0)', license: 'MIT', holder: 'Copyright (c) 2025 PDFSmaller.com' },
  { name: 'bmp-js / zlibjs / is-url / node-fetch', license: 'MIT', holder: 'Respective Open Source Authors' },
  { name: 'React & React DOM (v19.x)', license: 'MIT', holder: 'Copyright (c) Meta Platforms, Inc.' },
  { name: 'Lucide Icons / canvas-confetti', license: 'ISC', holder: 'Lucide Project / Kiril Vatev' },
  { name: 'pako (v1.0.11) / tslib (v2.9.1)', license: 'MIT & Zlib / 0BSD', holder: 'Vitaly Puzrin / Microsoft Corp.' },
];

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  theme: AppTheme;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  lang,
  theme,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DPF-20261107_2100';
  const isLight = theme === 'fresh-white';
  const [showNotices, setShowNotices] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl relative border ${
        isLight
          ? 'bg-white border-slate-200 text-slate-800 shadow-xl'
          : 'bg-[#12131D] border-white/10 text-gray-200'
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-lg transition cursor-pointer ${
            isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-gray-400'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-1 rounded-2xl bg-gradient-to-tr from-pink-500 via-indigo-500 to-sky-500 mb-3 shadow-lg shadow-pink-500/20">
            <div className={`p-3 rounded-xl ${isLight ? 'bg-white' : 'bg-[#0A0A0F]'}`}>
              <img 
                src="./icon.png" 
                alt="Dotori Icon" 
                className="w-12 h-12 object-contain" 
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
            </div>
          </div>

          <h2 className="text-xl font-bold flex items-center gap-2">
            <span>Dotori PDF Studio</span>
            <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              DPF
            </span>
          </h2>

          <p className="text-xs text-pink-500 font-semibold mt-1">
            {t.aboutAppDesc}
          </p>

          <div className={`mt-2 font-mono text-xs px-3 py-1 rounded-full border ${
            isLight ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-400'
          }`}>
            {version}
          </div>
        </div>

        <div className={`space-y-2.5 text-xs p-4 rounded-xl border mb-4 ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-300'
        }`}>
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="font-semibold text-indigo-400">{t.developer}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.licenseNotice}</span>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-400 shrink-0" />
            <span>{t.engineInfo}</span>
          </div>
        </div>

        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowNotices((v) => !v)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>오픈소스 라이선스 및 상표 고지 (Third-Party Notices)</span>
            </span>
            {showNotices ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showNotices && (
            <div className={`mt-2 max-h-44 overflow-y-auto rounded-xl border p-3 text-[11px] space-y-2 ${
              isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-black/30 border-white/10 text-gray-300'
            }`}>
              <p className="opacity-80 leading-relaxed">
                PDF, DOCX, XLSX, PPTX, HWPX, EPUB 등 문서 형식·서비스 명칭은 호환성 설명을 위한 각 권리자의 상표이며 본 앱과 제휴 관계가 없습니다. 전체 고지는 설치 폴더의 <code className="font-mono">NOTICE.txt</code> 및 <code className="font-mono">LICENSE.txt</code>를 참고하세요.
              </p>
              <div className="space-y-1.5 pt-1 border-t border-dashed border-gray-400/20">
                {THIRD_PARTY_NOTICES.map((item) => (
                  <div key={item.name} className="leading-snug">
                    <span className="font-bold">{item.name}</span>{' '}
                    <span className="text-indigo-400 font-mono">[{item.license}]</span>
                    <div className="opacity-70">{item.holder}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 shadow-md shadow-pink-500/20 transition cursor-pointer"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
};


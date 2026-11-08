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
import { X, Download, Maximize2, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { ImageFileItem, Language, Theme } from '../types';
import { translations } from '../i18n/translations';
import { formatBytes } from '../utils/imageConverter';

interface PreviewModalProps {
  item: ImageFileItem;
  lang: Language;
  theme: Theme;
  onClose: () => void;
  onDownload: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  item,
  lang,
  theme,
  onClose,
  onDownload,
}) => {
  const [activeTab, setActiveTab] = useState<'sideBySide' | 'converted' | 'original'>('converted');
  const t = translations[lang] || translations.ko;
  const isLight = theme === 'fresh-white';

  const extOriginal = item.name.split('.').pop()?.toUpperCase() || 'ORIGINAL';
  const extConverted = item.targetFormat.toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-150">
      <div
        className={`relative w-full max-w-4xl max-h-[92vh] rounded-3xl p-5 sm:p-7 shadow-2xl flex flex-col gap-4 overflow-hidden ${
          isLight
            ? 'bg-white text-slate-800 border border-slate-200'
            : 'bg-[#12131D] text-gray-200 border border-white/15'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between pb-3 border-b ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-bold truncate max-w-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {item.convertedFileName || item.name}
              </h3>
              <p className="text-xs text-indigo-400 font-semibold flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>
                  {item.originalWidth} × {item.originalHeight} px (1:1 원본 해상도 100% 동일 보존)
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {item.status === 'completed' && (
              <button
                onClick={onDownload}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{t.download}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition ${
                isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-gray-400'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className={`p-1 rounded-xl flex items-center gap-1 border text-xs font-bold ${
            isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'
          }`}>
            <button
              onClick={() => setActiveTab('converted')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'converted'
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-xs'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              변환 결과 ({extConverted})
            </button>
            <button
              onClick={() => setActiveTab('original')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'original'
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-xs'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              원본 ({extOriginal})
            </button>
            <button
              onClick={() => setActiveTab('sideBySide')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'sideBySide'
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-xs'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              나란히 비교
            </button>
          </div>

          {/* Size Info Badge */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className={isLight ? 'text-slate-600' : 'text-gray-400'}>
              원본: {formatBytes(item.originalSize)} ({extOriginal})
            </span>
            {item.convertedSize && (
              <>
                <ArrowRight className="w-3.5 h-3.5 text-pink-500" />
                <span className="text-emerald-500 font-bold">
                  변환: {formatBytes(item.convertedSize)} ({extConverted})
                </span>
              </>
            )}
          </div>
        </div>

        {/* Preview Viewport */}
        <div className={`flex-1 min-h-[350px] sm:min-h-[460px] rounded-2xl p-4 flex items-center justify-center overflow-auto checkerboard-pattern border ${
          isLight ? 'border-slate-200' : 'border-white/10'
        }`}>
          {activeTab === 'sideBySide' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full h-full">
              {/* Original */}
              <div className="flex flex-col items-center justify-center h-full">
                <span className="text-xs font-bold text-gray-400 mb-2">
                  원본 ({extOriginal}) - {item.originalWidth} × {item.originalHeight}
                </span>
                <img
                  src={item.previewUrl}
                  alt="Original"
                  className="max-h-[360px] max-w-full object-contain rounded-lg shadow-md"
                />
              </div>
              {/* Converted */}
              <div className="flex flex-col items-center justify-center h-full border-t sm:border-t-0 sm:border-l border-white/10 pt-4 sm:pt-0">
                <span className="text-xs font-bold text-emerald-400 mb-2">
                  변환됨 ({extConverted}) - {item.convertedWidth || item.originalWidth} × {item.convertedHeight || item.originalHeight}
                </span>
                <img
                  src={item.convertedUrl || item.previewUrl}
                  alt="Converted"
                  className="max-h-[360px] max-w-full object-contain rounded-lg shadow-md"
                />
              </div>
            </div>
          ) : activeTab === 'converted' ? (
            <div className="flex flex-col items-center justify-center h-full">
              <img
                src={item.convertedUrl || item.previewUrl}
                alt="Converted"
                className="max-h-[440px] max-w-full object-contain rounded-xl shadow-2xl"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <img
                src={item.previewUrl}
                alt="Original"
                className="max-h-[440px] max-w-full object-contain rounded-xl shadow-2xl"
              />
            </div>
          )}
        </div>

        {/* Bottom Banner */}
        <div className={`p-3 rounded-2xl flex items-center justify-between text-xs border ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-400'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold">{t.previewResolutionNotice}</span>
          </div>
          <span className="font-mono text-[11px] text-pink-500 font-bold">
            Quality: 100% Max / Lossless
          </span>
        </div>
      </div>
    </div>
  );
};


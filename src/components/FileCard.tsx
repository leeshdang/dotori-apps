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
  Download,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Eye,
  ArrowRight,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { ImageFileItem, Language, Theme, TargetFormat } from '../types';
import { translations } from '../i18n/translations';
import { formatBytes } from '../utils/imageConverter';

interface FileCardProps {
  item: ImageFileItem;
  lang: Language;
  theme: Theme;
  onConvertSingle: (id: string) => void;
  onDownloadSingle: (id: string) => void;
  onRemove: (id: string) => void;
  onChangeFormat: (id: string, format: TargetFormat) => void;
  onPreview: (item: ImageFileItem) => void;
}

export const FileCard: React.FC<FileCardProps> = ({
  item,
  lang,
  theme,
  onConvertSingle,
  onDownloadSingle,
  onRemove,
  onChangeFormat,
  onPreview,
}) => {
  const t = translations[lang] || translations.ko;
  const isLight = theme === 'fresh-white';

  const ext = item.name.split('.').pop()?.toUpperCase() || 'IMG';

  return (
    <div
      className={`rounded-2xl p-4 transition-all duration-200 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
        item.status === 'completed'
          ? isLight
            ? 'bg-emerald-50/40 border-emerald-200 shadow-sm'
            : 'bg-emerald-950/10 border-emerald-500/20'
          : item.status === 'error'
          ? isLight
            ? 'bg-rose-50/50 border-rose-200 shadow-sm'
            : 'bg-rose-950/10 border-rose-500/20'
          : isLight
          ? 'bg-white border-slate-200 shadow-sm hover:border-slate-300'
          : 'bg-[#12131D]/80 border-white/10 hover:border-white/20'
      }`}
    >
      {/* Left: Thumbnail & Info */}
      <div className="flex items-center gap-4 w-full sm:w-auto">
        {/* Thumbnail Preview Container */}
        <div
          onClick={() => onPreview(item)}
          className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border cursor-pointer group checkerboard-pattern ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
          title="클릭하여 1:1 미리보기"
        >
          <img
            src={item.convertedUrl || item.previewUrl}
            alt={item.name}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
            <Eye className="w-5 h-5" />
          </div>
          {/* Format Badge */}
          <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded text-[9px] font-black uppercase bg-black/75 text-pink-400">
            {ext}
          </span>
        </div>

        {/* File Details */}
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-xs sm:text-sm font-bold truncate max-w-[200px] sm:max-w-xs ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
              title={item.name}
            >
              {item.name}
            </span>
          </div>

          {/* Resolutions & Sizes */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            {/* Dimensions */}
            <span
              className={`font-mono text-[11px] font-semibold flex items-center gap-1 ${
                isLight ? 'text-slate-600' : 'text-gray-400'
              }`}
            >
              <Maximize2 className="w-3 h-3 text-indigo-400" />
              {item.originalWidth > 0 ? `${item.originalWidth} × ${item.originalHeight} px` : '해상도 확인중...'}
            </span>

            <span className="opacity-30">•</span>

            {/* Size Comparison */}
            <span
              className={`font-mono text-[11px] ${
                isLight ? 'text-slate-500' : 'text-gray-400'
              }`}
            >
              {formatBytes(item.originalSize)}
              {item.convertedSize && (
                <>
                  <span className="mx-1 text-pink-500 font-bold">➔</span>
                  <span className="text-emerald-500 font-bold">
                    {formatBytes(item.convertedSize)}
                  </span>
                </>
              )}
            </span>
          </div>

          {/* Resolution & Lossless Guarantee Tag */}
          <div className="mt-1 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-pink-500" />
              1:1 원본 해상도 유지 보장
            </span>
            {item.errorMessage && (
              <span className="text-[10px] text-rose-400 font-medium truncate max-w-xs">
                {item.errorMessage}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Format Selector & Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
        {/* Target Format Selector */}
        <div className={`p-1 rounded-xl flex items-center gap-1 border ${
          isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'
        }`}>
          <button
            type="button"
            onClick={() => onChangeFormat(item.id, 'jpeg')}
            disabled={item.status === 'converting'}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
              item.targetFormat === 'jpeg'
                ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-xs'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            JPG
          </button>
          <button
            type="button"
            onClick={() => onChangeFormat(item.id, 'png')}
            disabled={item.status === 'converting'}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
              item.targetFormat === 'png'
                ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-xs'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            PNG
          </button>
        </div>

        {/* Status Indicator / Single Convert Trigger */}
        {item.status === 'idle' && (
          <button
            type="button"
            onClick={() => onConvertSingle(item.id)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-500/10 hover:bg-pink-500/20 text-pink-500 border border-pink-500/30 transition cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>변환</span>
          </button>
        )}

        {item.status === 'converting' && (
          <div className="px-3 py-1.5 rounded-xl text-xs font-bold text-amber-500 bg-amber-500/10 border border-amber-500/30 flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>{t.converting}</span>
          </div>
        )}

        {item.status === 'completed' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDownloadSingle(item.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 transition cursor-pointer flex items-center gap-1.5"
              title="변환 파일 다운로드"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadSingle}</span>
            </button>
          </div>
        )}

        {item.status === 'error' && (
          <button
            type="button"
            onClick={() => onConvertSingle(item.id)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 transition cursor-pointer flex items-center gap-1.5"
            title="재시도"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>재시도</span>
          </button>
        )}

        {/* Remove Button */}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className={`p-2 rounded-xl transition cursor-pointer ${
            isLight
              ? 'hover:bg-rose-100 text-slate-400 hover:text-rose-600'
              : 'hover:bg-rose-500/20 text-gray-400 hover:text-rose-400'
          }`}
          title={t.removeFile}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};


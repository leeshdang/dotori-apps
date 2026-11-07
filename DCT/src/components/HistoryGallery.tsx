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
import { HistoryItem, Language } from '../types';
import { translations } from '../i18n/translations';
import { Trash2, Copy, Download, Image as ImageIcon, X } from 'lucide-react';

interface HistoryGalleryProps {
  lang: Language;
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
  onCopy: (item: HistoryItem) => void;
  onDownload: (item: HistoryItem) => void;
}

export const HistoryGallery: React.FC<HistoryGalleryProps> = ({
  lang,
  items,
  onSelect,
  onDelete,
  onClearAll,
  onClose,
  onCopy,
  onDownload,
}) => {
  const t = translations[lang] || translations.ko;

  return (
    <div className="fixed inset-y-0 right-0 w-80 sm:w-96 bg-[#12131D]/95 backdrop-blur-2xl border-l border-white/10 z-50 p-4 shadow-2xl flex flex-col gap-4 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-pink-400" />
          <h3 className="font-bold text-white text-sm">{t.gallery}</h3>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-pink-500/20 text-pink-300 font-bold">
            {items.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {items.length > 0 && (
            <button
              onClick={onClearAll}
              className="p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-rose-400 transition cursor-pointer"
              title="전체 삭제"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
        {items.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center text-gray-500 text-xs gap-2">
            <ImageIcon className="w-8 h-8 opacity-40" />
            <p>{t.emptyHistory}</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 transition flex flex-col gap-2 group"
            >
              <div
                onClick={() => onSelect(item)}
                className="relative w-full h-32 rounded-xl overflow-hidden bg-black/40 cursor-pointer border border-white/10"
              >
                <img
                  src={item.dataUrl}
                  alt={item.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition duration-200"
                />
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-gray-300">
                  {item.width} × {item.height}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[11px] text-gray-300 truncate max-w-[150px] font-medium">
                  {item.name}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onCopy(item)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition cursor-pointer"
                    title={t.copyToClipboard}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDownload(item)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition cursor-pointer"
                    title={t.saveImage}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 transition cursor-pointer"
                    title="삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

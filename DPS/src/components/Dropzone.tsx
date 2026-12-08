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

import React, { useRef } from 'react';
import { UploadCloud, Plus, ShieldCheck, FilePlus2 } from 'lucide-react';
import { Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';

interface DropzoneProps {
  lang: Language;
  theme: AppTheme;
  onFilesSelected: (files: File[]) => void;
  onCreateNewPdf?: () => void;
  isCompact?: boolean;
}

export const Dropzone: React.FC<DropzoneProps> = ({
  lang,
  theme,
  onFilesSelected,
  onCreateNewPdf,
  isCompact = false,
}) => {
  const t = translations[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isLight = theme === 'fresh-white';

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (isCompact) {
    return (
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed cursor-pointer transition ${
          isLight
            ? 'border-slate-300 hover:border-indigo-500 bg-slate-50 hover:bg-indigo-50/50 text-slate-700'
            : 'border-white/20 hover:border-pink-500 bg-white/5 hover:bg-white/10 text-gray-200'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp,.gif,.svg,.txt,.md,.html,.htm,.rtf,.csv,.xlsx,.xls,.docx,.hwpx"
          className="hidden"
        />
        <Plus className="w-4 h-4 text-pink-500" />
        <span className="text-xs font-semibold">{t.addMoreFiles}</span>
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`group relative flex flex-col items-center justify-center p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer ${
        isLight
          ? 'border-slate-300 hover:border-indigo-500 bg-white/80 hover:bg-indigo-50/40 shadow-lg shadow-slate-200/50'
          : 'border-white/15 hover:border-pink-500 bg-[#12131D]/80 hover:bg-[#12131D] shadow-2xl'
      }`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp,.gif,.svg,.txt,.md,.html,.htm,.rtf,.csv,.xlsx,.xls,.docx,.hwpx"
        className="hidden"
      />

      <div className="p-4 rounded-2xl bg-gradient-to-tr from-pink-500/20 via-indigo-500/20 to-sky-500/20 border border-white/10 group-hover:scale-110 transition-transform duration-300 mb-4 shadow-lg">
        <UploadCloud className="w-10 h-10 text-pink-400 group-hover:text-pink-300 transition-colors" />
      </div>

      <h3 className="text-base font-bold mb-1.5 text-center">
        {t.dropzoneTitle}
      </h3>
      <p className={`text-xs text-center max-w-md mb-4 leading-relaxed ${
        isLight ? 'text-slate-500' : 'text-gray-400'
      }`}>
        {t.dropzoneSubtitle}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-md shadow-pink-500/20 hover:opacity-95 transition cursor-pointer"
        >
          {t.selectFiles}
        </button>

        {onCreateNewPdf && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCreateNewPdf();
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition cursor-pointer ${
              isLight
                ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
            }`}
          >
            <FilePlus2 className="w-3.5 h-3.5 text-pink-500" />
            <span>{t.createNewPdf}</span>
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>100% 로컬 오프라인 처리 • 외부 전송 제로</span>
      </div>
    </div>
  );
};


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

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FolderOpen,
  Files,
  Sparkles,
  Shield,
  Cpu,
  ImagePlus,
  FolderPlus,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language, Theme } from '../types';

interface DropZoneProps {
  lang: Language;
  theme: Theme;
  onFilesAdded: (files: File[]) => void;
  compact?: boolean;
}

const SUPPORTED_EXTS = [
  'webp',
  'avif',
  'heic',
  'heif',
  'svg',
  'bmp',
  'ico',
  'tiff',
  'tif',
  'png',
  'jpg',
  'jpeg',
  'gif',
];

function isSupportedImage(file: File): boolean {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return SUPPORTED_EXTS.includes(ext) || file.type.startsWith('image/');
}

export const DropZone: React.FC<DropZoneProps> = ({
  lang,
  theme,
  onFilesAdded,
  compact = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const t = translations[lang] || translations.ko;
  const isLight = theme === 'fresh-white';

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const items = e.dataTransfer.items;
    const extractedFiles: File[] = [];

    // Recursive directory reader for folder drag-and-drop
    if (items && items.length > 0) {
      const entries: any[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (typeof (item as any).webkitGetAsEntry === 'function') {
          const entry = (item as any).webkitGetAsEntry();
          if (entry) entries.push(entry);
        } else if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file && isSupportedImage(file)) extractedFiles.push(file);
        }
      }

      const readEntry = async (entry: any): Promise<void> => {
        if (!entry) return;
        if (entry.isFile) {
          return new Promise<void>((resolve) => {
            entry.file(
              (file: File) => {
                if (isSupportedImage(file)) extractedFiles.push(file);
                resolve();
              },
              () => resolve()
            );
          });
        } else if (entry.isDirectory) {
          const reader = entry.createReader();
          return new Promise<void>((resolve) => {
            const readBatch = () => {
              reader.readEntries(
                async (subEntries: any[]) => {
                  if (!subEntries || subEntries.length === 0) {
                    resolve();
                  } else {
                    for (const sub of subEntries) {
                      await readEntry(sub);
                    }
                    readBatch();
                  }
                },
                () => resolve()
              );
            };
            readBatch();
          });
        }
      };

      for (const entry of entries) {
        await readEntry(entry);
      }
    } else if (e.dataTransfer.files) {
      for (let i = 0; i < e.dataTransfer.files.length; i++) {
        const file = e.dataTransfer.files[i];
        if (isSupportedImage(file)) extractedFiles.push(file);
      }
    }

    if (extractedFiles.length > 0) {
      onFilesAdded(extractedFiles);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files).filter(isSupportedImage);
      if (filesArray.length > 0) {
        onFilesAdded(filesArray);
      }
      e.target.value = '';
    }
  };

  const handleFolderInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files).filter(isSupportedImage);
      if (filesArray.length > 0) {
        onFilesAdded(filesArray);
      }
      e.target.value = '';
    }
  };

  if (compact) {
    return (
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full py-3.5 px-5 rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-wrap items-center justify-between gap-3 ${
          isDragOver
            ? 'border-pink-500 bg-pink-500/10 scale-[1.01]'
            : isLight
            ? 'border-slate-300 bg-slate-50 text-slate-700'
            : 'border-white/20 bg-white/5 text-gray-300'
        }`}
      >
        {/* Hidden File and Folder inputs */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInputChange}
          multiple
          accept="image/*,.webp,.avif,.heic,.heif,.svg,.bmp,.ico,.tiff"
          className="hidden"
        />
        <input
          type="file"
          ref={folderInputRef}
          onChange={handleFolderInputChange}
          // @ts-ignore
          webkitdirectory=""
          directory=""
          multiple
          className="hidden"
        />

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <ImagePlus className="w-4 h-4" />
          </div>
          <div className="text-left">
            <p className="text-xs sm:text-sm font-bold text-pink-500">
              + 추가 이미지 또는 폴더 끌어다 놓기
            </p>
            <p className="text-[11px] text-gray-400">
              WebP, AVIF, SVG, BMP, HEIC, PNG, JPG (다중 선택 및 폴더 지원)
            </p>
          </div>
        </div>

        {/* Buttons in compact mode */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => folderInputRef.current?.click()}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-sm hover:opacity-95 transition flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>폴더 추가</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer active:scale-95 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
            }`}
          >
            <Files className="w-3.5 h-3.5" />
            <span>파일 추가</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-full rounded-3xl border-2 border-dashed p-8 sm:p-12 transition-all duration-300 flex flex-col items-center justify-center text-center relative overflow-hidden group ${
        isDragOver
          ? 'border-pink-500 bg-pink-500/10 scale-[1.01] shadow-2xl shadow-pink-500/10'
          : isLight
          ? 'border-slate-300 hover:border-pink-500 bg-white/80 hover:bg-white text-slate-800 shadow-md'
          : 'border-white/15 hover:border-pink-500/60 bg-[#12131D]/70 hover:bg-[#12131D] text-gray-200'
      }`}
    >
      {/* Hidden File and Folder inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        multiple
        accept="image/*,.webp,.avif,.heic,.heif,.svg,.bmp,.ico,.tiff"
        className="hidden"
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleFolderInputChange}
        // @ts-ignore
        webkitdirectory=""
        directory=""
        multiple
        className="hidden"
      />

      {/* Background radial glow */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.3)_0%,transparent_70%)]" />

      {/* Main Icon */}
      <div
        onClick={() => folderInputRef.current?.click()}
        className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-sky-500 p-0.5 shadow-2xl shadow-pink-500/30 flex items-center justify-center cursor-pointer group-hover:scale-105 transition-transform duration-300 mb-5"
        title="클릭하여 폴더 선택"
      >
        <div
          className={`w-full h-full rounded-[22px] flex items-center justify-center ${
            isLight ? 'bg-white text-slate-900' : 'bg-[#0e0f18] text-white'
          }`}
        >
          <UploadCloud className="w-10 h-10 text-pink-500 animate-bounce duration-1000" />
        </div>
      </div>

      {/* Titles */}
      <h3 className={`text-base sm:text-xl font-extrabold mb-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
        {t.dropTitle}
      </h3>
      <p className={`text-xs sm:text-sm font-medium mb-6 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
        {t.dropSub}
      </p>

      {/* 2 Primary Action Buttons: Folder & Multiple Files */}
      <div className="flex flex-wrap items-center justify-center gap-3.5 mb-6">
        {/* Button 1: Select Entire Folder (Prominent CTA) */}
        <button
          type="button"
          onClick={() => folderInputRef.current?.click()}
          className="px-6 py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-pink-500 via-indigo-600 to-sky-500 shadow-xl shadow-pink-500/25 hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center gap-2.5"
        >
          <FolderOpen className="w-5 h-5 stroke-[2.5]" />
          <span>{t.selectFolderBtn}</span>
        </button>

        {/* Button 2: Select Multiple Files */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`px-5 py-3.5 rounded-2xl font-bold text-sm border shadow-sm transition-all cursor-pointer flex items-center gap-2.5 active:scale-95 ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
              : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
          }`}
        >
          <Files className="w-4 h-4 text-indigo-400" />
          <span>{t.selectFilesBtn}</span>
        </button>
      </div>

      {/* Supported formats & guarantees badge */}
      <div
        className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex flex-wrap items-center justify-center gap-3 border ${
          isLight
            ? 'bg-slate-50 border-slate-200 text-slate-600'
            : 'bg-white/5 border-white/10 text-gray-400'
        }`}
      >
        <span className="flex items-center gap-1.5 text-pink-500 font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          WebP · AVIF · SVG · BMP · HEIC · PNG · JPG
        </span>
        <span className="opacity-40">|</span>
        <span className="flex items-center gap-1 text-indigo-400">
          <Cpu className="w-3.5 h-3.5" />
          1:1 원본 해상도 유지
        </span>
        <span className="opacity-40">|</span>
        <span className="flex items-center gap-1 text-emerald-400">
          <Shield className="w-3.5 h-3.5" />
          100% 로컬 무손실 처리
        </span>
      </div>
    </div>
  );
};

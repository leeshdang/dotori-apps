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
  GripVertical, 
  Trash2, 
  Combine, 
  ArrowUp, 
  ArrowDown, 
  FileText,
  Download
} from 'lucide-react';
import { LoadedFile, Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';
import { Dropzone } from './Dropzone';
import { formatBytes } from '../utils/pdfEngine';

interface MergePanelProps {
  files: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (fileId: string) => void;
  onMoveFile: (index: number, direction: 'up' | 'down') => void;
  onMergeFiles: () => void;
}

export const MergePanel: React.FC<MergePanelProps> = ({
  files,
  lang,
  theme,
  onFilesSelected,
  onRemoveFile,
  onMoveFile,
  onMergeFiles,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  return (
    <div className="flex flex-col h-full gap-4 max-w-4xl mx-auto w-full">
      {/* Top Banner / Add files */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <Combine className="w-5 h-5 text-pink-500" />
            <span>{t.tabMerge}</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {t.mergeListTitle}
          </p>
        </div>

        <Dropzone
          lang={lang}
          theme={theme}
          onFilesSelected={onFilesSelected}
          isCompact={true}
        />
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        {files.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center">
            <Dropzone
              lang={lang}
              theme={theme}
              onFilesSelected={onFilesSelected}
            />
          </div>
        ) : (
          files.map((file, index) => (
            <div
              key={file.id}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800 shadow-xs hover:border-indigo-400'
                  : 'bg-[#12131D] border-white/10 text-gray-200 hover:border-white/20 shadow-md'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                  isLight ? 'bg-slate-100 text-slate-700' : 'bg-white/10 text-gray-300'
                }`}>
                  {index + 1}
                </span>

                <div className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-500">
                  <FileText className="w-5 h-5" />
                </div>

                <div>
                  <h4 className="text-sm font-semibold truncate max-w-xs sm:max-w-md">
                    {file.name}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-0.5">
                    <span>{formatBytes(file.size)}</span>
                    <span>•</span>
                    <span className="text-indigo-400 font-medium">
                      {file.pageCount} {lang === 'ko' ? '페이지' : 'pages'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Order buttons and delete */}
              <div className="flex items-center gap-1">
                <button
                  disabled={index === 0}
                  onClick={() => onMoveFile(index, 'up')}
                  className="p-1.5 rounded-lg hover:bg-black/10 disabled:opacity-20 cursor-pointer text-gray-400 hover:text-white"
                  title={t.moveUp}
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  disabled={index === files.length - 1}
                  onClick={() => onMoveFile(index, 'down')}
                  className="p-1.5 rounded-lg hover:bg-black/10 disabled:opacity-20 cursor-pointer text-gray-400 hover:text-white"
                  title={t.moveDown}
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onRemoveFile(file.id)}
                  className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer ml-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Merge Action Button */}
      {files.length > 0 && (
        <div className={`p-4 rounded-2xl flex items-center justify-between border backdrop-blur-xl ${
          isLight ? 'bg-white/95 border-slate-200' : 'bg-[#12131D]/90 border-white/10'
        }`}>
          <div className="text-xs text-gray-400">
            {t.totalFiles.replace('{count}', String(files.length))}
          </div>

          <button
            onClick={onMergeFiles}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-500 shadow-lg shadow-pink-500/25 hover:opacity-95 transition cursor-pointer"
          >
            <Combine className="w-4 h-4" />
            <span>{t.mergeBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
};


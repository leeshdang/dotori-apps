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
import { 
  FileImage, 
  FileText, 
  Download, 
  Sparkles,
  Archive
} from 'lucide-react';
import { LoadedFile, Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';
import { convertPdfToImagesZip, downloadFile } from '../utils/pdfEngine';

interface ConvertPanelProps {
  files: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  setStatus: (status: 'ready' | 'busy' | 'done' | 'failed') => void;
}

export const ConvertPanel: React.FC<ConvertPanelProps> = ({
  files,
  lang,
  theme,
  setStatus,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';
  const [selectedFileId, setSelectedFileId] = useState<string>(files[0]?.id || '');
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [quality, setQuality] = useState<'standard' | 'high'>('high');
  const [isExporting, setIsExporting] = useState(false);

  const activeFile = files.find((f) => f.id === selectedFileId) || files[0];

  const handleExportImages = async () => {
    if (!activeFile) return;
    try {
      setIsExporting(true);
      setStatus('busy');

      const scale = quality === 'high' ? 2.5 : 1.5;
      const zipBlob = await convertPdfToImagesZip(activeFile.data, format, scale);
      
      const zipName = `${activeFile.name.replace(/\.[^/.]+$/, '')}_images.zip`;
      downloadFile(zipBlob, zipName, 'application/zip');

      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-5 max-w-3xl mx-auto w-full">
      <div>
        <h2 className="text-base font-bold flex items-center gap-2">
          <FileImage className="w-5 h-5 text-indigo-400" />
          <span>{t.tabConvert}</span>
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {t.convertPdfToImg}
        </p>
      </div>

      {files.length === 0 ? (
        <div className={`p-8 rounded-3xl border text-center ${
          isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-[#12131D] border-white/10 text-gray-400'
        }`}>
          {t.noFilesLoaded}
        </div>
      ) : (
        <div className="space-y-4">
          {/* File Selector */}
          <div className={`p-4 rounded-2xl border ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#12131D] border-white/10'
          }`}>
            <label className="block text-xs font-semibold mb-2 text-gray-400">
              대상 문서 선택:
            </label>
            <select
              value={selectedFileId}
              onChange={(e) => setSelectedFileId(e.target.value)}
              className={`w-full p-2.5 rounded-xl text-sm font-medium border outline-hidden ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-black/30 border-white/15 text-white'
              }`}
            >
              {files.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.pageCount} 페이지)
                </option>
              ))}
            </select>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Format Option */}
            <div className={`p-4 rounded-2xl border ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#12131D] border-white/10'
            }`}>
              <label className="block text-xs font-semibold mb-2.5 text-gray-400">
                이미지 포맷:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormat('png')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    format === 'png'
                      ? 'bg-pink-500/20 border-pink-500 text-pink-400'
                      : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                  }`}
                >
                  PNG (무손실 투명도)
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('jpeg')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    format === 'jpeg'
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400'
                      : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                  }`}
                >
                  JPG (압축 화질)
                </button>
              </div>
            </div>

            {/* Quality Option */}
            <div className={`p-4 rounded-2xl border ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#12131D] border-white/10'
            }`}>
              <label className="block text-xs font-semibold mb-2.5 text-gray-400">
                해상도 (DPI):
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQuality('high')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    quality === 'high'
                      ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 border-pink-500 text-pink-400'
                      : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                  }`}
                >
                  {t.imageDpiHigh}
                </button>
                <button
                  type="button"
                  onClick={() => setQuality('standard')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    quality === 'standard'
                      ? 'bg-sky-500/20 border-sky-500 text-sky-400'
                      : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                  }`}
                >
                  {t.imageDpiStandard}
                </button>
              </div>
            </div>
          </div>

          {/* Download Action */}
          <div className="pt-2">
            <button
              onClick={handleExportImages}
              disabled={isExporting || !activeFile}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-500 shadow-xl shadow-pink-500/25 hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
            >
              <Archive className="w-4 h-4" />
              <span>
                {isExporting ? t.processing : format === 'png' ? t.exportPng : t.exportJpg}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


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
  Zap, 
  FileDown, 
  CheckCircle2, 
  Sparkles,
  ShieldCheck 
} from 'lucide-react';
import { LoadedFile, Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';
import { compressPdf, downloadFile, formatBytes } from '../utils/pdfEngine';

interface CompressPanelProps {
  files: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  setStatus: (status: 'ready' | 'busy' | 'done' | 'failed') => void;
}

export const CompressPanel: React.FC<CompressPanelProps> = ({
  files,
  lang,
  theme,
  setStatus,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';
  const [selectedFileId, setSelectedFileId] = useState<string>(files[0]?.id || '');
  const [level, setLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [isCompressing, setIsCompressing] = useState(false);
  const [resultInfo, setResultInfo] = useState<{ originalSize: number; compressedSize: number } | null>(null);

  const activeFile = files.find((f) => f.id === selectedFileId) || files[0];

  const handleCompress = async () => {
    if (!activeFile) return;
    try {
      setIsCompressing(true);
      setStatus('busy');

      const compressedBytes = await compressPdf(activeFile.data, level);
      
      setResultInfo({
        originalSize: activeFile.size,
        compressedSize: compressedBytes.length,
      });

      downloadFile(compressedBytes, `compressed_${activeFile.name}`);
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    } finally {
      setIsCompressing(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-5 max-w-2xl mx-auto w-full">
      <div>
        <h2 className="text-base font-bold flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400" />
          <span>{t.compressTitle}</span>
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {t.compressDesc}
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
          {/* Target File */}
          <div className={`p-4 rounded-2xl border ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#12131D] border-white/10'
          }`}>
            <label className="block text-xs font-semibold mb-2 text-gray-400">
              압축할 대상 파일:
            </label>
            <select
              value={selectedFileId}
              onChange={(e) => {
                setSelectedFileId(e.target.value);
                setResultInfo(null);
              }}
              className={`w-full p-2.5 rounded-xl text-sm font-medium border outline-hidden ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-black/30 border-white/15 text-white'
              }`}
            >
              {files.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({formatBytes(f.size)})
                </option>
              ))}
            </select>
          </div>

          {/* Compress Levels */}
          <div className={`p-4 rounded-2xl border ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#12131D] border-white/10'
          }`}>
            <label className="block text-xs font-semibold mb-3 text-gray-400">
              압축 강도 선택:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setLevel('low')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  level === 'low'
                    ? 'bg-sky-500/15 border-sky-500 text-sky-400'
                    : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="text-xs font-bold mb-1">가벼운 압축</div>
                <div className="text-[10px] text-gray-400">최고 품질 유지</div>
              </button>

              <button
                type="button"
                onClick={() => setLevel('medium')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  level === 'medium'
                    ? 'bg-gradient-to-tr from-pink-500/20 to-indigo-500/20 border-pink-500 text-pink-400'
                    : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="text-xs font-bold mb-1 flex items-center gap-1">
                  <span>균형 압축</span>
                  <span className="text-[9px] bg-pink-500 text-white px-1.5 py-0.2 rounded-full">추천</span>
                </div>
                <div className="text-[10px] text-gray-400">이메일/웹 제출용</div>
              </button>

              <button
                type="button"
                onClick={() => setLevel('high')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  level === 'high'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-400'
                    : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="text-xs font-bold mb-1">최대 압축</div>
                <div className="text-[10px] text-gray-400">초경량 크기 최적화</div>
              </button>
            </div>
          </div>

          {/* Result Stats */}
          {resultInfo && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-xs font-semibold text-emerald-400">
                  압축 최적화 완료!
                </span>
              </div>
              <div className="text-xs text-right">
                <span className="text-gray-400 line-through mr-2">
                  {formatBytes(resultInfo.originalSize)}
                </span>
                <span className="font-bold text-emerald-400 text-sm">
                  {formatBytes(resultInfo.compressedSize)}
                </span>
              </div>
            </div>
          )}

          {/* Compress Button */}
          <button
            onClick={handleCompress}
            disabled={isCompressing || !activeFile}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-500 shadow-xl shadow-pink-500/25 hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>{isCompressing ? t.processing : t.compressBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
};


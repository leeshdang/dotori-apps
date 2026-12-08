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

import React, { useRef, useState } from 'react';
import {
  RotateCw,
  RotateCcw,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Square,
  Download,
  FileCheck,
  Scissors,
  Crop,
  FilePlus,
  CopyPlus,
  Combine,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppTheme, Language, LoadedFile, PDFPageInfo } from '../types';
import { translations } from '../i18n/translations';
import {
  cropPdfPages,
  downloadFile,
  exportModifiedPagesPdf,
  splitPdfToZip,
} from '../utils/pdfEngine';

interface PageManagerPanelProps {
  pages: PDFPageInfo[];
  loadedFiles: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  onRotatePage: (pageId: string, delta: number) => void;
  onDeletePages: (pageIds: string[]) => void;
  onDuplicatePages: (pageIds: string[]) => void;
  onReversePages: () => void;
  onMovePage: (index: number, direction: 'up' | 'down') => void;
  onToggleSelectPage: (pageId: string) => void;
  onSelectAll: (select: boolean) => void;
  onSelectOddEven: (kind: 'odd' | 'even') => void;
  onInsertBlankPage: () => Promise<void>;
  onAddFiles: (files: File[]) => Promise<void>;
  onExportModified: (selectedOnly: boolean) => void;
  onApplyCroppedPdf: (newPdfBytes: Uint8Array) => Promise<void>;
}

export const PageManagerPanel: React.FC<PageManagerPanelProps> = ({
  pages,
  loadedFiles,
  lang,
  theme,
  onRotatePage,
  onDeletePages,
  onDuplicatePages,
  onReversePages,
  onMovePage,
  onToggleSelectPage,
  onSelectAll,
  onSelectOddEven,
  onInsertBlankPage,
  onAddFiles,
  onExportModified,
  onApplyCroppedPdf,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';
  const addFileRef = useRef<HTMLInputElement>(null);

  const [showSplitModal, setShowSplitModal] = useState(false);
  const [splitMode, setSplitMode] = useState<'single' | 'chunk' | 'ranges'>('single');
  const [chunkSize, setChunkSize] = useState(2);
  const [rangeSpec, setRangeSpec] = useState('1-2, 3-4');
  const [isSplitting, setIsSplitting] = useState(false);

  const [showCropModal, setShowCropModal] = useState(false);
  const [cropMargins, setCropMargins] = useState({ top: 5, right: 5, bottom: 5, left: 5 });
  const [cropTarget, setCropTarget] = useState<'all' | 'selected'>('all');
  const [isCropping, setIsCropping] = useState(false);

  const selectedPages = pages.filter((p) => p.selected);
  const hasSelected = selectedPages.length > 0;
  const allSelected = pages.length > 0 && selectedPages.length === pages.length;

  const panelCls = isLight
    ? 'bg-white/95 border-slate-200 text-slate-800 shadow-sm'
    : 'bg-[#12131D]/90 border-white/10 text-gray-200';
  const inputCls = isLight
    ? 'bg-slate-50 border-slate-300 text-slate-900'
    : 'bg-black/30 border-white/15 text-white';

  const handleSplitExecute = async () => {
    if (pages.length === 0) return;
    try {
      setIsSplitting(true);
      const fMap = new Map<string, LoadedFile>();
      loadedFiles.forEach((f) => fMap.set(f.id, f));
      const unifiedBytes = await exportModifiedPagesPdf(pages, fMap);
      const baseName = loadedFiles[0]?.name || 'dotori_split.pdf';
      const zipBlob = await splitPdfToZip(unifiedBytes, baseName, splitMode, {
        chunkSize,
        rangeSpec,
      });
      downloadFile(zipBlob, `${baseName.replace(/\.pdf$/i, '')}_split.zip`, 'application/zip');
      confetti({ particleCount: 70, spread: 60 });
      setShowSplitModal(false);
    } catch (err) {
      console.error(err);
      alert('PDF 분할 처리 중 오류가 발생했습니다.');
    } finally {
      setIsSplitting(false);
    }
  };

  const handleCropExecute = async () => {
    if (pages.length === 0) return;
    try {
      setIsCropping(true);
      const fMap = new Map<string, LoadedFile>();
      loadedFiles.forEach((f) => fMap.set(f.id, f));
      const unifiedBytes = await exportModifiedPagesPdf(pages, fMap);
      const targetIndices =
        cropTarget === 'selected' && hasSelected
          ? pages.map((p, idx) => (p.selected ? idx : -1)).filter((i) => i >= 0)
          : undefined;
      const croppedBytes = await cropPdfPages(unifiedBytes, cropMargins, targetIndices);
      await onApplyCroppedPdf(croppedBytes);
      confetti({ particleCount: 60, spread: 50 });
      setShowCropModal(false);
    } catch (err) {
      console.error(err);
      alert('페이지 자르기 중 오류가 발생했습니다.');
    } finally {
      setIsCropping(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-3 overflow-hidden">
      <input
        ref={addFileRef}
        type="file"
        multiple
        accept=".pdf,image/*"
        onChange={(e) => {
          if (e.target.files?.length) onAddFiles(Array.from(e.target.files));
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Action Ribbon */}
      <div className={`p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 border backdrop-blur-xl shrink-0 ${panelCls}`}>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => onSelectAll(!allSelected)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              isLight ? 'hover:bg-slate-100' : 'hover:bg-white/10'
            }`}
          >
            {allSelected ? <CheckSquare className="w-4 h-4 text-pink-500" /> : <Square className="w-4 h-4 opacity-60" />}
            <span>{allSelected ? t.deselectAll : t.selectAll}</span>
          </button>

          <button
            onClick={() => onSelectOddEven('odd')}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
              isLight ? 'bg-slate-100 hover:bg-slate-200' : 'bg-white/5 hover:bg-white/10'
            }`}
          >
            홀수쪽
          </button>
          <button
            onClick={() => onSelectOddEven('even')}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
              isLight ? 'bg-slate-100 hover:bg-slate-200' : 'bg-white/5 hover:bg-white/10'
            }`}
          >
            짝수쪽
          </button>

          <div className="h-4 w-px bg-gray-400/20 mx-1" />

          <button
            onClick={onInsertBlankPage}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 cursor-pointer"
          >
            <FilePlus className="w-3.5 h-3.5" />
            <span>빈 페이지 삽입</span>
          </button>

          <button
            onClick={() => addFileRef.current?.click()}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-sky-500/15 text-sky-400 border border-sky-500/30 cursor-pointer"
          >
            <Combine className="w-3.5 h-3.5" />
            <span>PDF·이미지 병합 추가</span>
          </button>

          <button
            onClick={() => setShowSplitModal(true)}
            disabled={pages.length === 0}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30 cursor-pointer disabled:opacity-40"
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>PDF 분할</span>
          </button>

          <button
            onClick={() => setShowCropModal(true)}
            disabled={pages.length === 0}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 cursor-pointer disabled:opacity-40"
          >
            <Crop className="w-3.5 h-3.5" />
            <span>페이지 자르기</span>
          </button>

          <button
            onClick={onReversePages}
            disabled={pages.length < 2}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-40 ${
              isLight ? 'hover:bg-slate-100' : 'hover:bg-white/10'
            }`}
            title="페이지 역순 정렬"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>역순</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {hasSelected && (
            <>
              <button
                onClick={() => selectedPages.forEach((p) => onRotatePage(p.id, -90))}
                className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                title={t.rotateLeft}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => selectedPages.forEach((p) => onRotatePage(p.id, 90))}
                className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                title={t.rotateRight}
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDuplicatePages(selectedPages.map((p) => p.id))}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-violet-500/15 text-violet-400 border border-violet-500/30 cursor-pointer"
              >
                <CopyPlus className="w-3.5 h-3.5" />
                <span>복제</span>
              </button>
              <button
                onClick={() => onDeletePages(selectedPages.map((p) => p.id))}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>삭제 ({selectedPages.length})</span>
              </button>
              <button
                onClick={() => onExportModified(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30 cursor-pointer"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>선택 추출</span>
              </button>
            </>
          )}

          <button
            onClick={() => onExportModified(false)}
            disabled={pages.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>병합/편집 PDF 저장</span>
          </button>
        </div>
      </div>

      {/* Pages Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-6">
          {pages.map((page, index) => (
            <div
              key={page.id}
              onClick={() => onToggleSelectPage(page.id)}
              className={`group relative flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer ${
                page.selected
                  ? 'ring-2 ring-pink-500 border-pink-500 bg-pink-500/10'
                  : isLight
                  ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-sm'
                  : 'bg-[#12131D] border-white/10 hover:border-white/30'
              }`}
            >
              <div className="w-full flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  {page.selected ? (
                    <CheckSquare className="w-4 h-4 text-pink-500" />
                  ) : (
                    <Square className="w-4 h-4 opacity-50" />
                  )}
                  <span className="font-mono text-xs font-bold">{index + 1}</span>
                </div>

                <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMovePage(index, 'up');
                    }}
                    className="p-1 rounded hover:bg-black/10 disabled:opacity-20 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={index === pages.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMovePage(index, 'down');
                    }}
                    className="p-1 rounded hover:bg-black/10 disabled:opacity-20 cursor-pointer"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="relative w-full aspect-[3/4] flex items-center justify-center bg-black/5 rounded-xl overflow-hidden mb-2 p-1.5">
                <img
                  src={page.thumbnailUrl}
                  alt={`Page ${index + 1}`}
                  style={{ transform: `rotate(${page.rotation}deg)` }}
                  className="max-w-full max-h-full object-contain rounded shadow-sm transition-transform bg-white"
                />
              </div>

              <div className="w-full flex items-center justify-between text-[10px] opacity-70 mb-1.5">
                <span className="truncate max-w-[110px]" title={page.fileName}>
                  {page.fileName}
                </span>
                <span>{page.rotation}°</span>
              </div>

              <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => onRotatePage(page.id, -90)} className="p-1 rounded hover:bg-white/10 cursor-pointer" title="좌 90°">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onRotatePage(page.id, 90)} className="p-1 rounded hover:bg-white/10 cursor-pointer" title="우 90°">
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onDuplicatePages([page.id])} className="p-1 rounded hover:bg-white/10 cursor-pointer" title="복제">
                  <CopyPlus className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onDeletePages([page.id])} className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer" title="삭제">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Split Modal */}
      {showSplitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-4 ${panelCls}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Scissors className="w-4 h-4 text-amber-500" />
                <span>PDF 문서 분할 (ZIP 일괄 내보내기)</span>
              </h3>
              <button onClick={() => setShowSplitModal(false)} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-white/10 cursor-pointer">
                <input type="radio" checked={splitMode === 'single'} onChange={() => setSplitMode('single')} className="accent-pink-500" />
                <span>1페이지씩 모든 페이지 개별 분할 ({pages.length}개 파일)</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-white/10 cursor-pointer">
                <input type="radio" checked={splitMode === 'chunk'} onChange={() => setSplitMode('chunk')} className="accent-pink-500" />
                <span>지정 페이지 수마다 균등 분할</span>
              </label>
              {splitMode === 'chunk' && (
                <div className="pl-6 flex items-center gap-2">
                  <span>페이지 단위:</span>
                  <input type="number" min={1} max={pages.length} value={chunkSize} onChange={(e) => setChunkSize(Number(e.target.value) || 1)} className={`w-20 px-2 py-1 rounded border ${inputCls}`} />
                </div>
              )}
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-white/10 cursor-pointer">
                <input type="radio" checked={splitMode === 'ranges'} onChange={() => setSplitMode('ranges')} className="accent-pink-500" />
                <span>사용자 지정 범위 분할</span>
              </label>
              {splitMode === 'ranges' && (
                <input
                  type="text"
                  value={rangeSpec}
                  onChange={(e) => setRangeSpec(e.target.value)}
                  placeholder="예: 1-3, 4-6, 7"
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                />
              )}
            </div>

            <button
              disabled={isSplitting}
              onClick={handleSplitExecute}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 cursor-pointer"
            >
              {isSplitting ? '분할 압축 중...' : '분할 실행 및 ZIP 다운로드'}
            </button>
          </div>
        </div>
      )}

      {/* Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-4 ${panelCls}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Crop className="w-4 h-4 text-emerald-500" />
                <span>페이지 여백 자르기 (CropBox)</span>
              </h3>
              <button onClick={() => setShowCropModal(false)} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {(['top', 'bottom', 'left', 'right'] as const).map((side) => (
                <div key={side}>
                  <label className="block mb-1 font-semibold opacity-75">
                    {side === 'top' ? '상단' : side === 'bottom' ? '하단' : side === 'left' ? '좌측' : '우측'} 여백 자르기 ({cropMargins[side]}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    value={cropMargins[side]}
                    onChange={(e) => setCropMargins({ ...cropMargins, [side]: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 text-xs">
              <button
                onClick={() => setCropTarget('all')}
                className={`flex-1 py-2 rounded-xl border font-bold cursor-pointer ${
                  cropTarget === 'all' ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500' : 'border-white/10'
                }`}
              >
                전체 페이지 적용
              </button>
              <button
                disabled={!hasSelected}
                onClick={() => setCropTarget('selected')}
                className={`flex-1 py-2 rounded-xl border font-bold cursor-pointer disabled:opacity-40 ${
                  cropTarget === 'selected' ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500' : 'border-white/10'
                }`}
              >
                선택한 페이지만 ({selectedPages.length})
              </button>
            </div>

            <button
              disabled={isCropping}
              onClick={handleCropExecute}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 cursor-pointer"
            >
              {isCropping ? '자르기 적용 중...' : '페이지 자르기 문서에 반영'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

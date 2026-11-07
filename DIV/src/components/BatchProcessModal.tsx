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
  ImageItem, 
  FilterSettings, 
  TransformSettings, 
  CropRect, 
  WatermarkSettings 
} from '../types/image';
import { 
  loadImageElement, 
  processImageToCanvas 
} from '../utils/imageProcessing';
import JSZip from 'jszip';
import { 
  Layers, 
  Check, 
  X, 
  Download, 
  CheckSquare, 
  Square, 
  Sparkles, 
  RotateCw, 
  Sliders, 
  Type, 
  FileCheck, 
  Loader2 
} from 'lucide-react';

interface BatchProcessModalProps {
  images: ImageItem[];
  currentIndex: number;
  currentFilters: FilterSettings;
  currentTransform: TransformSettings;
  currentCropRect: CropRect | null;
  currentWatermark: WatermarkSettings;
  onApplyBatchToImages: (updatedImages: ImageItem[]) => void;
  onClose: () => void;
}

export const BatchProcessModal: React.FC<BatchProcessModalProps> = ({
  images,
  currentIndex,
  currentFilters,
  currentTransform,
  currentCropRect,
  currentWatermark,
  onApplyBatchToImages,
  onClose,
}) => {
  // Selection state for each image (selected by default)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(images.map((img) => img.id))
  );

  // Processing mode: 'library' (update current app library) or 'zip' (download zip package)
  const [targetMode, setTargetMode] = useState<'library' | 'zip'>('library');
  const [exportFormat, setExportFormat] = useState<'same' | 'image/jpeg' | 'image/png' | 'image/webp'>('same');
  const [quality, setQuality] = useState(0.92);

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [currentProcessingName, setCurrentProcessingName] = useState<string>('');
  const [isComplete, setIsComplete] = useState(false);

  // Toggle selection
  const toggleSelectImage = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedIds(new Set(images.map((img) => img.id)));
  };

  const handleDeselectAll = () => {
    setSelectedIds(new Set());
  };

  // Summarize what changes will be applied
  const getAppliedSettingsSummary = () => {
    const list: string[] = [];

    // Transforms
    if (currentTransform.rotation !== 0) {
      list.push(`${currentTransform.rotation}° 회전`);
    }
    if (currentTransform.flipH) list.push('좌우 반전');
    if (currentTransform.flipV) list.push('상하 반전');

    // Filters
    if (currentFilters.brightness !== 0) list.push(`밝기 ${currentFilters.brightness > 0 ? '+' : ''}${currentFilters.brightness}`);
    if (currentFilters.contrast !== 0) list.push(`대비 ${currentFilters.contrast > 0 ? '+' : ''}${currentFilters.contrast}`);
    if (currentFilters.saturation !== 0) list.push(`채도 ${currentFilters.saturation > 0 ? '+' : ''}${currentFilters.saturation}`);
    if (currentFilters.temperature !== 0) list.push(`색온도 ${currentFilters.temperature > 0 ? '+' : ''}${currentFilters.temperature}`);
    if (currentFilters.vignette > 0) list.push(`비네팅 ${currentFilters.vignette}%`);
    if (currentFilters.blur > 0) list.push(`블러 ${currentFilters.blur}px`);
    if (currentFilters.grayscale) list.push('흑백 모드');
    if (currentFilters.sepia) list.push('세피아 톤');
    if (currentFilters.invert) list.push('색상 반전');

    // Watermark
    if (currentWatermark.enabled && currentWatermark.text.trim()) {
      list.push(`워터마크 ('${currentWatermark.text}')`);
    }

    // Crop
    if (currentCropRect) {
      list.push('영역 자르기 적용');
    }

    if (list.length === 0) {
      list.push('기본 원본 설정 (변경 사항 없음)');
    }

    return list;
  };

  // Run Batch Processing
  const handleExecuteBatch = async () => {
    if (selectedIds.size === 0) return;

    setIsProcessing(true);
    setProgressPercent(0);
    setIsComplete(false);

    try {
      const zip = targetMode === 'zip' ? new JSZip() : null;
      const updatedImages = [...images];
      const targetImages = images.filter((img) => selectedIds.has(img.id));
      const totalCount = targetImages.length;

      for (let i = 0; i < totalCount; i++) {
        const item = targetImages[i];
        setCurrentProcessingName(item.name);
        setProgressPercent(Math.round(((i) / totalCount) * 100));

        // Use originalSrc so transforms/filters apply cleanly
        const sourceUrl = item.originalSrc || item.src;
        const imgEl = await loadImageElement(sourceUrl);

        const canvas = await processImageToCanvas(
          imgEl,
          currentFilters,
          currentTransform,
          currentCropRect,
          currentWatermark
        );

        // Determine MIME type & Extension
        let mime = item.format === 'PNG' ? 'image/png' : 'image/jpeg';
        let ext = item.format.toLowerCase();

        if (exportFormat !== 'same') {
          mime = exportFormat;
          ext = exportFormat === 'image/png' ? 'png' : exportFormat === 'image/webp' ? 'webp' : 'jpg';
        }

        const dataUrl = canvas.toDataURL(mime, quality);

        if (targetMode === 'library') {
          // Update in-place in library
          const targetIndex = updatedImages.findIndex((img) => img.id === item.id);
          if (targetIndex !== -1) {
            updatedImages[targetIndex] = {
              ...updatedImages[targetIndex],
              src: dataUrl,
              width: canvas.width,
              height: canvas.height,
              sizeBytes: Math.round(dataUrl.length * 0.75),
            };
          }
        } else if (zip) {
          // Add to ZIP file
          const base64Data = dataUrl.split(',')[1];
          const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
          zip.file(`${baseName}_processed.${ext}`, base64Data, { base64: true });
        }

        setProgressPercent(Math.round(((i + 1) / totalCount) * 100));
      }

      if (targetMode === 'library') {
        onApplyBatchToImages(updatedImages);
      } else if (zip) {
        const blob = await zip.generateAsync({ type: 'blob' });
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `WinView_Batch_Export_${Date.now()}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(downloadUrl);
      }

      setIsComplete(true);
      setTimeout(() => {
        setIsProcessing(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Batch processing failed', err);
      setIsProcessing(false);
    }
  };

  const appliedList = getAppliedSettingsSummary();

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 select-none">
      <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl flex flex-col overflow-hidden text-neutral-200 max-h-[90vh]">
        {/* Header */}
        <div className="h-12 px-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/60 shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-neutral-100 flex items-center gap-2">
                <span>일괄 처리 (Batch Process)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800/60">
                  {selectedIds.size}개 선택됨
                </span>
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* 1. Summary of Current Filters & Transforms to be Applied */}
          <div className="p-3 bg-neutral-800/60 border border-neutral-700/60 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-neutral-300 flex items-center gap-1.5 text-[11px]">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>선택한 이미지들에 일괄 적용될 설정</span>
              </span>
              <span className="text-[10px] text-neutral-400">
                (현재 활성화된 필터 및 회전값)
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {appliedList.map((item, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-700 font-mono text-[10px] text-blue-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* 2. Image Selection Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-neutral-300 text-[11px]">
                적용 대상 이미지 선택 ({selectedIds.size} / {images.length})
              </span>

              <div className="flex items-center gap-2 text-[10px]">
                <button
                  onClick={handleSelectAll}
                  className="text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                >
                  <CheckSquare className="w-3 h-3" />
                  <span>전체 선택</span>
                </button>
                <span className="text-neutral-600">·</span>
                <button
                  onClick={handleDeselectAll}
                  className="text-neutral-400 hover:text-neutral-200 flex items-center gap-1 cursor-pointer"
                >
                  <Square className="w-3 h-3" />
                  <span>전체 해제</span>
                </button>
              </div>
            </div>

            {/* Thumbnail Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-52 overflow-y-auto p-1 bg-neutral-950/40 rounded-lg border border-neutral-800">
              {images.map((img, idx) => {
                const isSelected = selectedIds.has(img.id);
                const isCurrentViewing = idx === currentIndex;

                return (
                  <div
                    key={img.id}
                    onClick={() => toggleSelectImage(img.id)}
                    className={`relative rounded-lg p-1.5 border cursor-pointer transition-all flex flex-col gap-1 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-950/20 shadow-sm'
                        : 'border-neutral-800 bg-neutral-900/60 opacity-50 hover:opacity-80'
                    }`}
                  >
                    {/* Checkbox badge */}
                    <div className="absolute top-2 left-2 z-10 w-4 h-4 rounded flex items-center justify-center bg-black/70 text-white">
                      {isSelected ? (
                        <Check className="w-3 h-3 text-blue-400" />
                      ) : null}
                    </div>

                    {/* Current badge */}
                    {isCurrentViewing && (
                      <span className="absolute top-2 right-2 z-10 px-1 py-0.2 rounded text-[8px] bg-blue-600 text-white font-medium">
                        현재 편집 중
                      </span>
                    )}

                    {/* Image Thumbnail */}
                    <div className="w-full h-20 rounded overflow-hidden bg-neutral-950 checkerboard-bg">
                      <img
                        src={img.src}
                        alt={img.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="truncate text-[10px] text-neutral-300 font-medium" title={img.name}>
                      {img.name}
                    </div>

                    <div className="text-[9px] font-mono text-neutral-500">
                      {img.width}×{img.height} ({img.format})
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Output Options (Library vs ZIP) */}
          <div className="space-y-2 pt-1 border-t border-neutral-800">
            <span className="font-semibold text-neutral-300 text-[11px] block">
              출력 및 적용 방식
            </span>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setTargetMode('library')}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                  targetMode === 'library'
                    ? 'border-blue-500 bg-blue-950/30 text-neutral-100'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <div className="font-semibold text-[11px] text-blue-400 flex items-center gap-1.5 mb-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>라이브러리에 즉시 반영</span>
                </div>
                <p className="text-[10px] text-neutral-400 leading-normal">
                  현재 프로그램 뷰어 및 필름스트립 목록의 이미지들을 즉시 일괄 변환합니다. (원본 되돌리기 가능)
                </p>
              </button>

              <button
                onClick={() => setTargetMode('zip')}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                  targetMode === 'zip'
                    ? 'border-blue-500 bg-blue-950/30 text-neutral-100'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <div className="font-semibold text-[11px] text-emerald-400 flex items-center gap-1.5 mb-1">
                  <Download className="w-3.5 h-3.5" />
                  <span>ZIP 압축 파일로 다운로드</span>
                </div>
                <p className="text-[10px] text-neutral-400 leading-normal">
                  변환된 모든 이미지를 하나의 ZIP 파일로 패키징하여 컴퓨터에 다운로드합니다.
                </p>
              </button>
            </div>

            {targetMode === 'zip' && (
              <div className="p-2.5 bg-neutral-950 rounded-lg border border-neutral-800 flex items-center gap-4 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="text-neutral-400">저장 포맷:</span>
                  <select
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as any)}
                    className="bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-neutral-200"
                  >
                    <option value="same">각 이미지 원본 포맷 유지</option>
                    <option value="image/jpeg">모두 JPEG로 변환</option>
                    <option value="image/png">모두 PNG로 변환</option>
                    <option value="image/webp">모두 WebP로 변환</option>
                  </select>
                </div>

                {exportFormat !== 'image/png' && (
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-400">품질:</span>
                    <span className="font-mono text-neutral-200">{Math.round(quality * 100)}%</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Progress Bar when running */}
          {isProcessing && (
            <div className="p-3 bg-neutral-950 rounded-lg border border-blue-800/80 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-neutral-300 flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                  <span>
                    {isComplete ? '일괄 변환 완료!' : `처리 중... ${currentProcessingName}`}
                  </span>
                </span>
                <span className="font-mono text-blue-400 font-semibold">
                  {progressPercent}%
                </span>
              </div>

              <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-150 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="h-14 px-4 border-t border-neutral-800 flex items-center justify-between bg-neutral-950/60 shrink-0">
          <div className="text-[11px] text-neutral-400">
            {selectedIds.size === 0 ? (
              <span className="text-red-400">적용할 이미지를 1개 이상 선택하세요.</span>
            ) : (
              <span>선택된 {selectedIds.size}개의 이미지에 설정이 적용됩니다.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium cursor-pointer"
            >
              취소
            </button>

            <button
              onClick={handleExecuteBatch}
              disabled={isProcessing || selectedIds.size === 0}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>처리 진행 중...</span>
                </>
              ) : isComplete ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>완료됨!</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {targetMode === 'library'
                      ? `${selectedIds.size}개 일괄 적용 실행`
                      : `${selectedIds.size}개 일괄 ZIP 생성`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { useState } from 'react';
import {
  ImageItem,
  FilterSettings,
  TransformSettings,
  CropRect,
  WatermarkSettings,
} from '../types/image';
import {
  loadImageElement,
  processImageToCanvas,
  createOffscreenCanvas,
} from '../utils/imageProcessing';
import JSZip from 'jszip';
import {
  Layers,
  Check,
  X,
  Download,
  CheckSquare,
  Square,
  RotateCw,
  Sliders,
  Type,
  Maximize2,
  FileCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface BatchProcessModalProps {
  images: ImageItem[];
  initialSelectedIds?: string[];
  currentFilters: FilterSettings;
  currentTransform: TransformSettings;
  currentCropRect: CropRect | null;
  currentWatermark: WatermarkSettings;
  theme?: 'dotori' | 'fresh-white';
  onApplyBatchToImages: (updatedImages: ImageItem[]) => void;
  onClose: () => void;
}

export const BatchProcessModal: React.FC<BatchProcessModalProps> = ({
  images,
  initialSelectedIds,
  currentFilters,
  currentTransform,
  currentCropRect,
  currentWatermark,
  theme = 'fresh-white',
  onApplyBatchToImages,
  onClose,
}) => {
  const isLight = theme === 'fresh-white';

  // Selection state for each image
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => {
    if (initialSelectedIds && initialSelectedIds.length > 0) {
      return new Set(initialSelectedIds);
    }
    return new Set(images.map((img) => img.id));
  });

  // Editable Batch Options State (User directly chooses & customizes here!)
  // 1. Transform
  const [enableTransform, setEnableTransform] = useState(
    currentTransform.rotation !== 0 || currentTransform.flipH || currentTransform.flipV
  );
  const [rotation, setRotation] = useState<number>(currentTransform.rotation || 0);
  const [flipH, setFlipH] = useState<boolean>(currentTransform.flipH);
  const [flipV, setFlipV] = useState<boolean>(currentTransform.flipV);

  // 2. Resize
  const [enableResize, setEnableResize] = useState(false);
  const [resizeMode, setResizeMode] = useState<'percent' | 'maxWidth'>('percent');
  const [scalePercent, setScalePercent] = useState<number>(50);
  const [maxWidthPx, setMaxWidthPx] = useState<number>(1280);

  // 3. Filters & Color
  const [enableFilters, setEnableFilters] = useState(
    currentFilters.brightness !== 0 ||
      currentFilters.contrast !== 0 ||
      currentFilters.saturation !== 0 ||
      currentFilters.grayscale ||
      currentFilters.sepia ||
      currentFilters.invert
  );
  const [brightness, setBrightness] = useState<number>(currentFilters.brightness);
  const [contrast, setContrast] = useState<number>(currentFilters.contrast);
  const [saturation, setSaturation] = useState<number>(currentFilters.saturation);
  const [grayscale, setGrayscale] = useState<boolean>(currentFilters.grayscale);
  const [sepia, setSepia] = useState<boolean>(currentFilters.sepia);
  const [invert, setInvert] = useState<boolean>(currentFilters.invert);

  // 4. Watermark
  const [enableWatermark, setEnableWatermark] = useState(currentWatermark.enabled);
  const [watermarkText, setWatermarkText] = useState(
    currentWatermark.text || 'Dotori Image Viewer'
  );
  const [watermarkPosition, setWatermarkPosition] = useState<
    'bottom-right' | 'bottom-left' | 'top-left' | 'top-right' | 'center'
  >(currentWatermark.position || 'bottom-right');
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(
    currentWatermark.opacity || 0.7
  );

  // 5. Output Mode & Format
  const [targetMode, setTargetMode] = useState<'library' | 'zip'>('library');
  const [exportFormat, setExportFormat] = useState<
    'same' | 'image/jpeg' | 'image/png' | 'image/webp'
  >('same');
  const [quality, setQuality] = useState(0.92);

  // Processing Status
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [currentProcessingName, setCurrentProcessingName] = useState<string>('');
  const [isComplete, setIsComplete] = useState(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const toggleSelectImage = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => setSelectedIds(new Set(images.map((img) => img.id)));
  const handleDeselectAll = () => setSelectedIds(new Set());

  const hasAnyActiveOperation = () => {
    const hasT = enableTransform && (rotation !== 0 || flipH || flipV);
    const hasR = enableResize;
    const hasF =
      enableFilters &&
      (brightness !== 0 ||
        contrast !== 0 ||
        saturation !== 0 ||
        grayscale ||
        sepia ||
        invert);
    const hasW = enableWatermark && watermarkText.trim().length > 0;
    const hasFmt = exportFormat !== 'same';
    return hasT || hasR || hasF || hasW || hasFmt;
  };

  const handleExecuteBatch = async () => {
    setValidationMsg(null);
    if (selectedIds.size === 0) {
      setValidationMsg('편집할 이미지를 최소 1개 이상 선택해 주세요.');
      return;
    }
    if (!hasAnyActiveOperation()) {
      setValidationMsg(
        '적용할 편집 내용(회전/대칭, 크기 조절, 색상/필터, 워터마크, 포맷 변환)을 하나 이상 체크해 주세요.'
      );
      return;
    }

    setIsProcessing(true);
    setProgressPercent(0);
    setIsComplete(false);

    const effectiveTransform: TransformSettings = enableTransform
      ? { rotation, flipH, flipV }
      : { rotation: 0, flipH: false, flipV: false };

    const effectiveFilters: FilterSettings = enableFilters
      ? {
          brightness,
          contrast,
          saturation,
          exposure: 0,
          temperature: 0,
          vignette: 0,
          blur: 0,
          sharpen: 0,
          grayscale,
          sepia,
          invert,
        }
      : {
          brightness: 0,
          contrast: 0,
          saturation: 0,
          exposure: 0,
          temperature: 0,
          vignette: 0,
          blur: 0,
          sharpen: 0,
          grayscale: false,
          sepia: false,
          invert: false,
        };

    const effectiveWatermark: WatermarkSettings = {
      enabled: enableWatermark && watermarkText.trim().length > 0,
      text: watermarkText.trim(),
      fontSize: 32,
      color: '#ffffff',
      opacity: watermarkOpacity,
      position: watermarkPosition,
    };

    try {
      const zip = targetMode === 'zip' ? new JSZip() : null;
      const updatedImages = [...images];
      const targetImages = images.filter((img) => selectedIds.has(img.id));
      const totalCount = targetImages.length;

      for (let i = 0; i < totalCount; i++) {
        const item = targetImages[i];
        setCurrentProcessingName(item.name);
        setProgressPercent(Math.round((i / totalCount) * 100));

        const sourceUrl = item.src || item.originalSrc;
        const imgEl = await loadImageElement(sourceUrl);

        let canvas = await processImageToCanvas(
          imgEl,
          effectiveFilters,
          effectiveTransform,
          currentCropRect,
          effectiveWatermark
        );

        // Apply Resize if enabled
        if (enableResize) {
          let newW = canvas.width;
          let newH = canvas.height;
          if (resizeMode === 'percent') {
            const ratio = Math.max(5, Math.min(200, scalePercent)) / 100;
            newW = Math.max(1, Math.round(canvas.width * ratio));
            newH = Math.max(1, Math.round(canvas.height * ratio));
          } else if (resizeMode === 'maxWidth' && maxWidthPx > 0 && canvas.width > maxWidthPx) {
            const ratio = maxWidthPx / canvas.width;
            newW = Math.round(maxWidthPx);
            newH = Math.max(1, Math.round(canvas.height * ratio));
          }

          if (newW !== canvas.width || newH !== canvas.height) {
            const [rCanvas, rCtx] = createOffscreenCanvas(newW, newH);
            rCtx.imageSmoothingEnabled = true;
            rCtx.imageSmoothingQuality = 'high';
            rCtx.drawImage(canvas, 0, 0, newW, newH);
            canvas = rCanvas;
          }
        }

        let mime =
          item.format === 'PNG'
            ? 'image/png'
            : item.format === 'WEBP'
              ? 'image/webp'
              : 'image/jpeg';
        let ext = item.format.toLowerCase();
        let newFormat = item.format;

        if (exportFormat !== 'same') {
          mime = exportFormat;
          ext =
            exportFormat === 'image/png'
              ? 'png'
              : exportFormat === 'image/webp'
                ? 'webp'
                : 'jpg';
          newFormat =
            exportFormat === 'image/png'
              ? 'PNG'
              : exportFormat === 'image/webp'
                ? 'WEBP'
                : 'JPEG';
        }

        const dataUrl = canvas.toDataURL(mime, quality);

        if (targetMode === 'library') {
          const targetIndex = updatedImages.findIndex((img) => img.id === item.id);
          if (targetIndex !== -1) {
            updatedImages[targetIndex] = {
              ...updatedImages[targetIndex],
              src: dataUrl,
              originalSrc: dataUrl,
              width: canvas.width,
              height: canvas.height,
              format: newFormat,
              sizeBytes: Math.round(dataUrl.length * 0.75),
            };
          }
        } else if (zip) {
          const base64Data = dataUrl.split(',')[1];
          const dotIdx = item.name.lastIndexOf('.');
          const baseName = dotIdx > 0 ? item.name.substring(0, dotIdx) : item.name;
          zip.file(`${baseName}_edited.${ext}`, base64Data, { base64: true });
        }

        setProgressPercent(Math.round(((i + 1) / totalCount) * 100));
      }

      if (targetMode === 'library') {
        onApplyBatchToImages(updatedImages);
      } else if (zip) {
        const blob = await zip.generateAsync({ type: 'blob' });
        const reader = new FileReader();
        const zipDataUrl: string = await new Promise((res) => {
          reader.onload = () => res(reader.result as string);
          reader.readAsDataURL(blob);
        });

        const native = (window as any).dotoriNative;
        const defaultZipName = `Dotori_Batch_${Date.now()}.zip`;
        if (native?.saveFilePrompt) {
          await native.saveFilePrompt({
            defaultName: defaultZipName,
            filter: 'ZIP Archive (*.zip)|*.zip|All Files (*.*)|*.*',
            data: zipDataUrl,
          });
        } else {
          const downloadUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = downloadUrl;
          a.download = defaultZipName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(downloadUrl);
        }
      }

      setIsComplete(true);
      setTimeout(() => {
        setIsProcessing(false);
        onClose();
      }, 900);
    } catch (err) {
      console.error('Batch processing failed', err);
      setIsProcessing(false);
      setValidationMsg('일괄 처리 중 오류가 발생했습니다.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 select-none"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col overflow-hidden border max-h-[90vh] ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-neutral-900 border-neutral-700 text-neutral-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`h-13 px-5 border-b flex items-center justify-between shrink-0 ${
            isLight
              ? 'bg-slate-50 border-slate-200'
              : 'bg-neutral-950/60 border-neutral-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`p-1.5 rounded-lg border ${
                isLight
                  ? 'bg-indigo-50 text-indigo-600 border-indigo-200'
                  : 'bg-blue-600/20 text-blue-400 border-blue-500/30'
              }`}
            >
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm flex items-center gap-2">
                <span>일괄 편집 (Batch Edit)</span>
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                    isLight
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-blue-950 text-blue-400 border border-blue-800/60'
                  }`}
                >
                  {selectedIds.size}장 선택됨
                </span>
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg cursor-pointer ${
              isLight
                ? 'hover:bg-slate-200 text-slate-500'
                : 'hover:bg-neutral-800 text-neutral-400'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main 2-Column Body */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left Column (5 cols): Select Images */}
          <div
            className={`md:col-span-5 flex flex-col rounded-xl border overflow-hidden ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-neutral-950/40 border-neutral-800'
            }`}
          >
            <div
              className={`px-3 py-2 border-b flex items-center justify-between text-xs ${
                isLight ? 'bg-white border-slate-200' : 'bg-neutral-900/80 border-neutral-800'
              }`}
            >
              <span className="font-semibold">대상 이미지 ({selectedIds.size}/{images.length})</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSelectAll}
                  className="text-indigo-500 hover:underline cursor-pointer text-[11px] font-medium"
                >
                  전체 선택
                </button>
                <span className="opacity-30">|</span>
                <button
                  onClick={handleDeselectAll}
                  className="opacity-70 hover:underline cursor-pointer text-[11px]"
                >
                  해제
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-[420px]">
              {images.map((img) => {
                const isSelected = selectedIds.has(img.id);
                return (
                  <div
                    key={img.id}
                    onClick={() => toggleSelectImage(img.id)}
                    className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? isLight
                          ? 'bg-indigo-50/70 border-indigo-300'
                          : 'bg-blue-900/20 border-blue-500/40'
                        : isLight
                          ? 'bg-white border-slate-200 hover:border-slate-300'
                          : 'bg-neutral-900/50 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-indigo-500 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 opacity-40 shrink-0" />
                    )}
                    <img
                      src={img.src}
                      alt={img.name}
                      className="w-10 h-10 object-cover rounded shrink-0 bg-black/10"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="font-medium truncate">{img.name}</div>
                      <div className="text-[10px] opacity-60 font-mono">
                        {img.width}×{img.height} · {img.format}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (7 cols): Batch Editing Actions Configurator */}
          <div className="md:col-span-7 flex flex-col gap-3 text-xs">
            {/* 1. Transform Card */}
            <div
              className={`p-3 rounded-xl border space-y-2.5 ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-neutral-800/40 border-neutral-800'
              }`}
            >
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableTransform}
                  onChange={(e) => setEnableTransform(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4"
                />
                <RotateCw className="w-4 h-4 text-indigo-500" />
                <span>회전 및 대칭 반전</span>
              </label>

              {enableTransform && (
                <div className="pl-6 space-y-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[0, 90, 180, 270].map((deg) => (
                      <button
                        key={deg}
                        onClick={() => setRotation(deg)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                          rotation === deg
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : isLight
                              ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                              : 'bg-neutral-900 border-neutral-700 text-neutral-300'
                        }`}
                      >
                        {deg === 0 ? '회전 안함' : `${deg}° 회전`}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 pt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={flipH}
                        onChange={(e) => setFlipH(e.target.checked)}
                        className="accent-indigo-600"
                      />
                      <span>좌우 반전</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={flipV}
                        onChange={(e) => setFlipV(e.target.checked)}
                        className="accent-indigo-600"
                      />
                      <span>상하 반전</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Resize Card */}
            <div
              className={`p-3 rounded-xl border space-y-2.5 ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-neutral-800/40 border-neutral-800'
              }`}
            >
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableResize}
                  onChange={(e) => setEnableResize(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4"
                />
                <Maximize2 className="w-4 h-4 text-emerald-500" />
                <span>크기(해상도) 일괄 조절</span>
              </label>

              {enableResize && (
                <div className="pl-6 space-y-2 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setResizeMode('percent')}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        resizeMode === 'percent'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : isLight
                            ? 'bg-white border-slate-200 text-slate-700'
                            : 'bg-neutral-900 border-neutral-700'
                      }`}
                    >
                      비율 축소/확대 (%)
                    </button>
                    <button
                      onClick={() => setResizeMode('maxWidth')}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        resizeMode === 'maxWidth'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : isLight
                            ? 'bg-white border-slate-200 text-slate-700'
                            : 'bg-neutral-900 border-neutral-700'
                      }`}
                    >
                      최대 가로폭 제한 (px)
                    </button>
                  </div>

                  {resizeMode === 'percent' ? (
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={10}
                        max={200}
                        step={5}
                        value={scalePercent}
                        onChange={(e) => setScalePercent(Number(e.target.value))}
                        className="flex-1 accent-emerald-600"
                      />
                      <span className="font-mono font-bold w-12 text-right">{scalePercent}%</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span>최대 가로 너비:</span>
                      <input
                        type="number"
                        min={100}
                        max={8000}
                        value={maxWidthPx}
                        onChange={(e) => setMaxWidthPx(Number(e.target.value))}
                        className={`w-24 px-2 py-1 rounded border font-mono ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900'
                            : 'bg-neutral-900 border-neutral-700 text-white'
                        }`}
                      />
                      <span>px (비율 유지)</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Filters & Effects Card */}
            <div
              className={`p-3 rounded-xl border space-y-2.5 ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-neutral-800/40 border-neutral-800'
              }`}
            >
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableFilters}
                  onChange={(e) => setEnableFilters(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4"
                />
                <Sliders className="w-4 h-4 text-amber-500" />
                <span>색상 보정 & 필터 효과</span>
              </label>

              {enableFilters && (
                <div className="pl-6 space-y-2 pt-1">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span>밝기</span>
                        <span className="font-mono">{brightness}</span>
                      </div>
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        value={brightness}
                        onChange={(e) => setBrightness(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span>대비</span>
                        <span className="font-mono">{contrast}</span>
                      </div>
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        value={contrast}
                        onChange={(e) => setContrast(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span>채도</span>
                        <span className="font-mono">{saturation}</span>
                      </div>
                      <input
                        type="range"
                        min={-100}
                        max={100}
                        value={saturation}
                        onChange={(e) => setSaturation(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={grayscale}
                        onChange={(e) => setGrayscale(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span>흑백</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sepia}
                        onChange={(e) => setSepia(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span>세피아</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={invert}
                        onChange={(e) => setInvert(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span>색상 반전</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Watermark Card */}
            <div
              className={`p-3 rounded-xl border space-y-2.5 ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-neutral-800/40 border-neutral-800'
              }`}
            >
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableWatermark}
                  onChange={(e) => setEnableWatermark(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4"
                />
                <Type className="w-4 h-4 text-pink-500" />
                <span>워터마크 텍스트 일괄 삽입</span>
              </label>

              {enableWatermark && (
                <div className="pl-6 space-y-2 pt-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      placeholder="삽입할 텍스트 입력..."
                      className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-900'
                          : 'bg-neutral-900 border-neutral-700 text-white'
                      }`}
                    />
                    <select
                      value={watermarkPosition}
                      onChange={(e) => setWatermarkPosition(e.target.value as any)}
                      className={`px-2 py-1.5 rounded-lg border text-xs ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-900'
                          : 'bg-neutral-900 border-neutral-700 text-white'
                      }`}
                    >
                      <option value="bottom-right">우측 하단</option>
                      <option value="bottom-left">좌측 하단</option>
                      <option value="top-right">우측 상단</option>
                      <option value="top-left">좌측 상단</option>
                      <option value="center">정중앙</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] opacity-75">투명도</span>
                    <input
                      type="range"
                      min={0.1}
                      max={1.0}
                      step={0.1}
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                      className="flex-1 accent-pink-500"
                    />
                    <span className="font-mono w-10 text-right">{Math.round(watermarkOpacity * 100)}%</span>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Output Target & Format */}
            <div
              className={`p-3 rounded-xl border space-y-2.5 ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-neutral-800/40 border-neutral-800'
              }`}
            >
              <div className="font-bold flex items-center gap-2">
                <Download className="w-4 h-4 text-blue-500" />
                <span>포맷 변환 및 저장 방식</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTargetMode('library')}
                  className={`py-2 px-3 rounded-lg border font-medium text-center cursor-pointer ${
                    targetMode === 'library'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : isLight
                        ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        : 'bg-neutral-900 border-neutral-700 text-neutral-300'
                  }`}
                >
                  현재 뷰어 목록에 바로 반영
                </button>
                <button
                  onClick={() => setTargetMode('zip')}
                  className={`py-2 px-3 rounded-lg border font-medium text-center cursor-pointer ${
                    targetMode === 'zip'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : isLight
                        ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        : 'bg-neutral-900 border-neutral-700 text-neutral-300'
                  }`}
                >
                  ZIP 압축 파일로 내보내기
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span>파일 형식:</span>
                  <select
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as any)}
                    className={`px-2 py-1 rounded border text-xs ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-neutral-900 border-neutral-700 text-white'
                    }`}
                  >
                    <option value="same">원본 형식 유지</option>
                    <option value="image/jpeg">JPG 변환</option>
                    <option value="image/png">PNG 변환</option>
                    <option value="image/webp">WebP 변환</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 flex-1 min-w-[140px]">
                  <span>품질:</span>
                  <input
                    type="range"
                    min={0.3}
                    max={1.0}
                    step={0.02}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="flex-1 accent-indigo-600"
                  />
                  <span className="font-mono">{Math.round(quality * 100)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Validation & Progress Banner */}
        {validationMsg && (
          <div className="mx-4 mb-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationMsg}</span>
          </div>
        )}

        {(isProcessing || isComplete) && (
          <div
            className={`mx-4 mb-2 p-3 rounded-xl border ${
              isLight ? 'bg-indigo-50 border-indigo-200' : 'bg-neutral-950 border-neutral-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-2 font-medium">
                {isComplete ? (
                  <>
                    <FileCheck className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-600 font-bold">일괄 편집 완료!</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                    <span>처리 중: {currentProcessingName}</span>
                  </>
                )}
              </div>
              <span className="font-mono font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-indigo-600 transition-all duration-150"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          className={`px-5 py-3 border-t flex items-center justify-end gap-2 shrink-0 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-neutral-950/60 border-neutral-800'
          }`}
        >
          <button
            onClick={onClose}
            disabled={isProcessing}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              isLight
                ? 'bg-slate-200/70 hover:bg-slate-200 text-slate-700'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
            }`}
          >
            닫기
          </button>
          <button
            onClick={handleExecuteBatch}
            disabled={isProcessing || selectedIds.size === 0}
            className="flex items-center gap-1.5 px-5 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 disabled:opacity-40 text-white text-xs font-bold shadow-md cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>
              {targetMode === 'zip'
                ? `${selectedIds.size}개 일괄 편집 후 ZIP 저장`
                : `${selectedIds.size}개 이미지 일괄 편집 적용`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

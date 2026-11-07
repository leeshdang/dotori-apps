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
  FilterSettings, 
  TransformSettings, 
  CropRect, 
  WatermarkSettings 
} from '../types/image';
import { 
  Sliders, 
  RotateCw, 
  FlipHorizontal, 
  FlipVertical, 
  Crop, 
  Type, 
  Maximize2, 
  RotateCcw, 
  X, 
  Rotate3D,
  Sparkles,
  Undo2,
  Redo2
} from 'lucide-react';

interface EditPanelProps {
  filters: FilterSettings;
  onChangeFilters: (filters: FilterSettings) => void;
  transform: TransformSettings;
  onChangeTransform: (transform: TransformSettings) => void;
  cropRect: CropRect | null;
  onChangeCropRect: (crop: CropRect | null) => void;
  watermark: WatermarkSettings;
  onChangeWatermark: (watermark: WatermarkSettings) => void;
  onResetAll: () => void;
  onClose: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  imageWidth: number;
  imageHeight: number;
  onApplyResize: (newWidth: number, newHeight: number) => void;
}

export const EditPanel: React.FC<EditPanelProps> = ({
  filters,
  onChangeFilters,
  transform,
  onChangeTransform,
  cropRect,
  onChangeCropRect,
  watermark,
  onChangeWatermark,
  onResetAll,
  onClose,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  imageWidth,
  imageHeight,
  onApplyResize,
}) => {
  const [activeTab, setActiveTab] = useState<'adjust' | 'filter' | 'crop' | 'resize' | 'watermark'>('adjust');

  // Resize local state
  const [resizeW, setResizeW] = useState(imageWidth || 1920);
  const [resizeH, setResizeH] = useState(imageHeight || 1080);
  const [lockAspect, setLockAspect] = useState(true);

  const aspectRatio = imageWidth && imageHeight ? imageWidth / imageHeight : 1.77;

  const handleWidthChange = (w: number) => {
    setResizeW(w);
    if (lockAspect && aspectRatio > 0) {
      setResizeH(Math.round(w / aspectRatio));
    }
  };

  const handleHeightChange = (h: number) => {
    setResizeH(h);
    if (lockAspect && aspectRatio > 0) {
      setResizeW(Math.round(h * aspectRatio));
    }
  };

  // Quick Presets
  const applyPreset = (presetName: string) => {
    switch (presetName) {
      case 'vivid':
        onChangeFilters({
          ...filters,
          contrast: 25,
          saturation: 40,
          brightness: 5,
          exposure: 10,
          temperature: 5,
          vignette: 15,
          grayscale: false,
          sepia: false,
          invert: false,
        });
        break;
      case 'cinematic':
        onChangeFilters({
          ...filters,
          contrast: 30,
          saturation: -15,
          temperature: 15,
          exposure: -5,
          vignette: 45,
          grayscale: false,
          sepia: false,
          invert: false,
        });
        break;
      case 'bw_contrast':
        onChangeFilters({
          ...filters,
          contrast: 50,
          brightness: 10,
          grayscale: true,
          sepia: false,
          invert: false,
          vignette: 25,
        });
        break;
      case 'vintage':
        onChangeFilters({
          ...filters,
          contrast: -10,
          saturation: -20,
          sepia: true,
          temperature: 30,
          vignette: 35,
          grayscale: false,
          invert: false,
        });
        break;
      case 'warm_sunset':
        onChangeFilters({
          ...filters,
          temperature: 45,
          saturation: 25,
          contrast: 15,
          brightness: 5,
          vignette: 20,
          grayscale: false,
          sepia: false,
          invert: false,
        });
        break;
      case 'noir':
        onChangeFilters({
          ...filters,
          contrast: 70,
          brightness: -15,
          vignette: 60,
          grayscale: true,
          sepia: false,
          invert: false,
        });
        break;
      case 'reset':
      default:
        onChangeFilters({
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
        });
        break;
    }
  };

  // Preset aspect ratio cropping
  const applyCropRatio = (ratio: number | null) => {
    if (ratio === null) {
      onChangeCropRect(null); // Clear crop
      return;
    }

    // Default centered crop
    const imgAspect = (imageWidth || 1920) / (imageHeight || 1080);
    let cropW = 0.8;
    let cropH = 0.8;

    if (ratio > imgAspect) {
      cropW = 0.9;
      cropH = cropW * (imgAspect / ratio);
    } else {
      cropH = 0.9;
      cropW = cropH * (ratio / imgAspect);
    }

    onChangeCropRect({
      x: (1 - cropW) / 2,
      y: (1 - cropH) / 2,
      width: cropW,
      height: cropH,
    });
  };

  return (
    <aside className="w-80 h-full bg-neutral-900 border-l border-neutral-800 flex flex-col z-30 select-none text-neutral-200 shrink-0">
      {/* Top Header */}
      <div className="h-11 px-3 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-xs text-neutral-100">이미지 편집 스튜디오</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="실행 취소 (Ctrl+Z)"
            className="p-1 rounded hover:bg-neutral-800 disabled:opacity-30 text-neutral-300"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="다시 실행 (Ctrl+Y)"
            className="p-1 rounded hover:bg-neutral-800 disabled:opacity-30 text-neutral-300"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onResetAll}
            title="원본으로 초기화"
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            title="닫기"
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-800 bg-neutral-900/60 text-xs">
        <button
          onClick={() => setActiveTab('adjust')}
          className={`flex-1 py-2 text-center font-medium transition-colors cursor-pointer border-b-2 ${
            activeTab === 'adjust' ? 'border-blue-500 text-blue-400 bg-neutral-800/40' : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          조정
        </button>
        <button
          onClick={() => setActiveTab('filter')}
          className={`flex-1 py-2 text-center font-medium transition-colors cursor-pointer border-b-2 ${
            activeTab === 'filter' ? 'border-blue-500 text-blue-400 bg-neutral-800/40' : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          필터
        </button>
        <button
          onClick={() => setActiveTab('crop')}
          className={`flex-1 py-2 text-center font-medium transition-colors cursor-pointer border-b-2 ${
            activeTab === 'crop' ? 'border-blue-500 text-blue-400 bg-neutral-800/40' : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          자르기
        </button>
        <button
          onClick={() => setActiveTab('resize')}
          className={`flex-1 py-2 text-center font-medium transition-colors cursor-pointer border-b-2 ${
            activeTab === 'resize' ? 'border-blue-500 text-blue-400 bg-neutral-800/40' : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          크기
        </button>
        <button
          onClick={() => setActiveTab('watermark')}
          className={`flex-1 py-2 text-center font-medium transition-colors cursor-pointer border-b-2 ${
            activeTab === 'watermark' ? 'border-blue-500 text-blue-400 bg-neutral-800/40' : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          서명
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
        {/* 1. ADJUSTMENTS TAB */}
        {activeTab === 'adjust' && (
          <div className="space-y-3.5">
            {/* Quick Rotate & Flip Controls */}
            <div>
              <span className="text-[11px] font-semibold text-neutral-400 mb-2 block">변환 및 회전</span>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  onClick={() => onChangeTransform({ ...transform, rotation: (transform.rotation + 270) % 360 })}
                  className="py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 rounded text-center flex flex-col items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-neutral-300" />
                  <span className="text-[10px]">90° 좌</span>
                </button>
                <button
                  onClick={() => onChangeTransform({ ...transform, rotation: (transform.rotation + 90) % 360 })}
                  className="py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 rounded text-center flex flex-col items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-neutral-300" />
                  <span className="text-[10px]">90° 우</span>
                </button>
                <button
                  onClick={() => onChangeTransform({ ...transform, flipH: !transform.flipH })}
                  className={`py-1.5 px-2 rounded text-center flex flex-col items-center gap-1 cursor-pointer ${
                    transform.flipH ? 'bg-blue-600 text-white' : 'bg-neutral-800 hover:bg-neutral-700'
                  }`}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span className="text-[10px]">좌우반전</span>
                </button>
                <button
                  onClick={() => onChangeTransform({ ...transform, flipV: !transform.flipV })}
                  className={`py-1.5 px-2 rounded text-center flex flex-col items-center gap-1 cursor-pointer ${
                    transform.flipV ? 'bg-blue-600 text-white' : 'bg-neutral-800 hover:bg-neutral-700'
                  }`}
                >
                  <FlipVertical className="w-3.5 h-3.5" />
                  <span className="text-[10px]">상하반전</span>
                </button>
              </div>
            </div>

            <div className="h-px bg-neutral-800 my-2" />

            {/* Sliders */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>밝기 (Brightness)</span>
                  <span className="font-mono text-neutral-400">{filters.brightness}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={filters.brightness}
                  onChange={(e) => onChangeFilters({ ...filters, brightness: Number(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-700 rounded-lg appearance-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>대비 (Contrast)</span>
                  <span className="font-mono text-neutral-400">{filters.contrast}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={filters.contrast}
                  onChange={(e) => onChangeFilters({ ...filters, contrast: Number(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-700 rounded-lg appearance-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>채도 (Saturation)</span>
                  <span className="font-mono text-neutral-400">{filters.saturation}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={filters.saturation}
                  onChange={(e) => onChangeFilters({ ...filters, saturation: Number(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-700 rounded-lg appearance-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>색온도 (Temperature)</span>
                  <span className="font-mono text-neutral-400">{filters.temperature}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={filters.temperature}
                  onChange={(e) => onChangeFilters({ ...filters, temperature: Number(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-700 rounded-lg appearance-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>비네팅 (Vignette)</span>
                  <span className="font-mono text-neutral-400">{filters.vignette}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={filters.vignette}
                  onChange={(e) => onChangeFilters({ ...filters, vignette: Number(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-700 rounded-lg appearance-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>블러 / 흐림 (Blur)</span>
                  <span className="font-mono text-neutral-400">{filters.blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={filters.blur}
                  onChange={(e) => onChangeFilters({ ...filters, blur: Number(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-700 rounded-lg appearance-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* 2. FILTERS / PRESETS TAB */}
        {activeTab === 'filter' && (
          <div className="space-y-3">
            <span className="text-[11px] font-semibold text-neutral-400 mb-2 block">원클릭 스타일 프리셋</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => applyPreset('reset')}
                className="p-2.5 rounded bg-neutral-800 hover:bg-neutral-700 text-left border border-neutral-700/60"
              >
                <div className="font-medium text-neutral-200">원본 (Original)</div>
                <div className="text-[10px] text-neutral-400">모든 필터 초기화</div>
              </button>

              <button
                onClick={() => applyPreset('vivid')}
                className="p-2.5 rounded bg-neutral-800 hover:bg-neutral-700 text-left border border-neutral-700/60"
              >
                <div className="font-medium text-emerald-400">선명하게 (Vivid)</div>
                <div className="text-[10px] text-neutral-400">채도 및 고대비 부스트</div>
              </button>

              <button
                onClick={() => applyPreset('cinematic')}
                className="p-2.5 rounded bg-neutral-800 hover:bg-neutral-700 text-left border border-neutral-700/60"
              >
                <div className="font-medium text-blue-400">시네마틱 (Film)</div>
                <div className="text-[10px] text-neutral-400">영화 톤 및 비네팅</div>
              </button>

              <button
                onClick={() => applyPreset('vintage')}
                className="p-2.5 rounded bg-neutral-800 hover:bg-neutral-700 text-left border border-neutral-700/60"
              >
                <div className="font-medium text-amber-400">빈티지 (Vintage)</div>
                <div className="text-[10px] text-neutral-400">세피아 감성 레트로</div>
              </button>

              <button
                onClick={() => applyPreset('bw_contrast')}
                className="p-2.5 rounded bg-neutral-800 hover:bg-neutral-700 text-left border border-neutral-700/60"
              >
                <div className="font-medium text-neutral-100">흑백 모노크롬</div>
                <div className="text-[10px] text-neutral-400">강렬한 흑백 대비</div>
              </button>

              <button
                onClick={() => applyPreset('warm_sunset')}
                className="p-2.5 rounded bg-neutral-800 hover:bg-neutral-700 text-left border border-neutral-700/60"
              >
                <div className="font-medium text-orange-400">웜 선셋 (Sunset)</div>
                <div className="text-[10px] text-neutral-400">따뜻한 황혼 노을 톤</div>
              </button>
            </div>

            <div className="h-px bg-neutral-800 my-2" />

            {/* Quick Effects Toggles */}
            <div className="space-y-1.5">
              <label className="flex items-center justify-between p-2 rounded bg-neutral-800/60 hover:bg-neutral-800 cursor-pointer">
                <span>흑백 모드 (Grayscale)</span>
                <input
                  type="checkbox"
                  checked={filters.grayscale}
                  onChange={(e) => onChangeFilters({ ...filters, grayscale: e.target.checked })}
                  className="rounded text-blue-600"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded bg-neutral-800/60 hover:bg-neutral-800 cursor-pointer">
                <span>세피아 톤 (Sepia)</span>
                <input
                  type="checkbox"
                  checked={filters.sepia}
                  onChange={(e) => onChangeFilters({ ...filters, sepia: e.target.checked })}
                  className="rounded text-blue-600"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded bg-neutral-800/60 hover:bg-neutral-800 cursor-pointer">
                <span>색상 반전 (Invert)</span>
                <input
                  type="checkbox"
                  checked={filters.invert}
                  onChange={(e) => onChangeFilters({ ...filters, invert: e.target.checked })}
                  className="rounded text-blue-600"
                />
              </label>
            </div>
          </div>
        )}

        {/* 3. CROP TAB */}
        {activeTab === 'crop' && (
          <div className="space-y-3">
            <span className="text-[11px] font-semibold text-neutral-400 mb-2 block">비율별 자르기 프리셋</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => applyCropRatio(null)}
                className={`p-2 rounded text-center border cursor-pointer ${
                  cropRect === null ? 'border-blue-500 bg-blue-600/20 text-blue-300' : 'border-neutral-700 bg-neutral-800 text-neutral-300'
                }`}
              >
                전체 (원본)
              </button>

              <button
                onClick={() => applyCropRatio(1.0)}
                className="p-2 rounded text-center border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
              >
                1:1 정사각형
              </button>

              <button
                onClick={() => applyCropRatio(16 / 9)}
                className="p-2 rounded text-center border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
              >
                16:9 와이드 (HD/4K)
              </button>

              <button
                onClick={() => applyCropRatio(9 / 16)}
                className="p-2 rounded text-center border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
              >
                9:16 모바일 세로
              </button>

              <button
                onClick={() => applyCropRatio(4 / 3)}
                className="p-2 rounded text-center border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
              >
                4:3 클래식
              </button>

              <button
                onClick={() => applyCropRatio(3 / 2)}
                className="p-2 rounded text-center border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
              >
                3:2 카메라 표준
              </button>
            </div>

            {cropRect && (
              <div className="p-3 bg-blue-950/40 border border-blue-800/60 rounded text-[11px] text-blue-200">
                자르기 영역이 활성화되었습니다. [내보내기] 시 선택한 영역만 저장됩니다.
              </div>
            )}
          </div>
        )}

        {/* 4. RESIZE TAB */}
        {activeTab === 'resize' && (
          <div className="space-y-3">
            <span className="text-[11px] font-semibold text-neutral-400 mb-2 block">해상도 변경 (Resize)</span>

            <div className="space-y-2">
              <div>
                <label className="text-[11px] text-neutral-400 block mb-1">너비 (Width, px)</label>
                <input
                  type="number"
                  value={resizeW}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded px-2.5 py-1.5 font-mono text-neutral-100"
                />
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 block mb-1">높이 (Height, px)</label>
                <input
                  type="number"
                  value={resizeH}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded px-2.5 py-1.5 font-mono text-neutral-100"
                />
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lockAspect}
                  onChange={(e) => setLockAspect(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span className="text-neutral-300">종횡비 고정 (Lock Aspect Ratio)</span>
              </label>

              <div className="pt-2 flex gap-1.5">
                {[0.25, 0.5, 0.75, 1.5, 2.0].map((scale) => (
                  <button
                    key={scale}
                    onClick={() => {
                      handleWidthChange(Math.round((imageWidth || 1920) * scale));
                    }}
                    className="flex-1 py-1 bg-neutral-800 hover:bg-neutral-700 rounded text-[10px] text-neutral-300"
                  >
                    {scale * 100}%
                  </button>
                ))}
              </div>

              <button
                onClick={() => onApplyResize(resizeW, resizeH)}
                className="w-full mt-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded transition-colors"
              >
                크기 적용
              </button>
            </div>
          </div>
        )}

        {/* 5. WATERMARK TAB */}
        {activeTab === 'watermark' && (
          <div className="space-y-3">
            <span className="text-[11px] font-semibold text-neutral-400 mb-2 block">텍스트 서명 / 워터마크</span>

            <label className="flex items-center justify-between p-2 rounded bg-neutral-800/60 cursor-pointer">
              <span>워터마크 활성화</span>
              <input
                type="checkbox"
                checked={watermark.enabled}
                onChange={(e) => onChangeWatermark({ ...watermark, enabled: e.target.checked })}
                className="rounded text-blue-600"
              />
            </label>

            <div>
              <label className="text-[11px] text-neutral-400 block mb-1">워터마크 문구</label>
              <input
                type="text"
                value={watermark.text}
                onChange={(e) => onChangeWatermark({ ...watermark, text: e.target.value })}
                placeholder="© 2026 WinView Studio"
                className="w-full bg-neutral-800 border border-neutral-700 rounded px-2.5 py-1.5 text-neutral-100"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span>글자 크기 (Font Size)</span>
                <span className="font-mono text-neutral-400">{watermark.fontSize}px</span>
              </div>
              <input
                type="range"
                min="14"
                max="96"
                value={watermark.fontSize}
                onChange={(e) => onChangeWatermark({ ...watermark, fontSize: Number(e.target.value) })}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span>투명도 (Opacity)</span>
                <span className="font-mono text-neutral-400">{Math.round(watermark.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={watermark.opacity}
                onChange={(e) => onChangeWatermark({ ...watermark, opacity: Number(e.target.value) })}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[11px] text-neutral-400 block mb-1">위치</label>
              <select
                value={watermark.position}
                onChange={(e) => onChangeWatermark({ ...watermark, position: e.target.value as any })}
                className="w-full bg-neutral-800 border border-neutral-700 rounded px-2.5 py-1.5 text-neutral-200"
              >
                <option value="bottom-right">우측 하단 (Bottom Right)</option>
                <option value="bottom-left">좌측 하단 (Bottom Left)</option>
                <option value="top-right">우측 상단 (Top Right)</option>
                <option value="top-left">좌측 상단 (Top Left)</option>
                <option value="center">정중앙 (Center)</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

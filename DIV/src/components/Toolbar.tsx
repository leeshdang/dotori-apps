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
import { 
  FolderOpen, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  RotateCw, 
  FlipHorizontal, 
  FlipVertical, 
  Crop, 
  ZoomIn, 
  ZoomOut, 
  Expand, 
  Sliders, 
  Play, 
  Eye, 
  Pipette, 
  BarChart2, 
  Info, 
  Download,
  Sparkles,
  Plus,
  Layers
} from 'lucide-react';

interface ToolbarProps {
  currentIndex: number;
  totalImages: number;
  zoomPercent: number;
  onOpenFiles: (files: FileList | null) => void;
  onNext: () => void;
  onPrevious: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitToScreen: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onFlipHorizontal: () => void;
  onFlipVertical: () => void;
  isCropActive: boolean;
  onToggleCrop: () => void;
  isEditOpen: boolean;
  onToggleEdit: () => void;
  isCompareActive: boolean;
  onToggleCompare: () => void;
  isLoupeActive: boolean;
  onToggleLoupe: () => void;
  isHistogramOpen: boolean;
  onToggleHistogram: () => void;
  isInfoOpen: boolean;
  onToggleInfo: () => void;
  onStartSlideshow: () => void;
  onOpenExport: () => void;
  onOpenBatchProcess: () => void;
  onLoadSamples: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  currentIndex,
  totalImages,
  zoomPercent,
  onOpenFiles,
  onNext,
  onPrevious,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitToScreen,
  onRotateLeft,
  onRotateRight,
  onFlipHorizontal,
  onFlipVertical,
  isCropActive,
  onToggleCrop,
  isEditOpen,
  onToggleEdit,
  isCompareActive,
  onToggleCompare,
  isLoupeActive,
  onToggleLoupe,
  isHistogramOpen,
  onToggleHistogram,
  isInfoOpen,
  onToggleInfo,
  onStartSlideshow,
  onOpenExport,
  onOpenBatchProcess,
  onLoadSamples,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="w-full h-11 border-b border-neutral-800 bg-neutral-900/90 mica-backdrop px-2 flex items-center justify-between overflow-x-auto text-xs z-30 scrollbar-none">
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => onOpenFiles(e.target.files)}
        multiple
        accept="image/*,.heic,.avif"
        className="hidden"
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={(e) => onOpenFiles(e.target.files)}
        // @ts-expect-error webkitdirectory is standard in Chromium browsers
        webkitdirectory=""
        className="hidden"
      />

      {/* Left Group: Open Files & Navigation */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => fileInputRef.current?.click()}
          title="파일 열기 (Ctrl+O)"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-neutral-800 text-neutral-200 transition-colors cursor-pointer"
        >
          <FolderOpen className="w-4 h-4 text-blue-400" />
          <span className="font-medium hidden sm:inline">열기</span>
        </button>

        <button
          onClick={() => folderInputRef.current?.click()}
          title="폴더 단위로 열기"
          className="px-2 py-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer hidden md:flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>폴더</span>
        </button>

        <button
          onClick={onLoadSamples}
          title="고화질 샘플 갤러리 로드"
          className="px-2 py-1.5 rounded hover:bg-neutral-800 text-amber-400 hover:text-amber-300 transition-colors cursor-pointer flex items-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">샘플</span>
        </button>

        <div className="h-4 w-px bg-neutral-800 mx-1" />

        {/* Previous & Next */}
        <button
          onClick={onPrevious}
          disabled={totalImages <= 1}
          title="이전 이미지 (Left Arrow)"
          className="p-1.5 rounded hover:bg-neutral-800 disabled:opacity-40 text-neutral-300 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="px-1 text-[11px] font-mono tabular-nums text-neutral-400">
          {totalImages > 0 ? `${currentIndex + 1}/${totalImages}` : '0/0'}
        </span>

        <button
          onClick={onNext}
          disabled={totalImages <= 1}
          title="다음 이미지 (Right Arrow / Space)"
          className="p-1.5 rounded hover:bg-neutral-800 disabled:opacity-40 text-neutral-300 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Center Group: Zoom & Transforms */}
      <div className="flex items-center gap-1 shrink-0 mx-2">
        <button
          onClick={onZoomOut}
          title="축소 (-)"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={onResetZoom}
          title="원본 크기 (100% / 0)"
          className="px-2 py-1 rounded hover:bg-neutral-800 text-neutral-300 font-mono text-[11px] transition-colors cursor-pointer"
        >
          {Math.round(zoomPercent)}%
        </button>

        <button
          onClick={onZoomIn}
          title="확대 (+)"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-neutral-800 mx-1" />

        {/* Rotate & Flip */}
        <button
          onClick={onRotateLeft}
          title="반시계 90° 회전"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onRotateRight}
          title="시계 90° 회전"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onFlipHorizontal}
          title="좌우 반전"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer hidden sm:block"
        >
          <FlipHorizontal className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onFlipVertical}
          title="상하 반전"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer hidden md:block"
        >
          <FlipVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right Group: Features & Export */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onToggleCrop}
          title="자르기 도구 (C)"
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            isCropActive ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
          }`}
        >
          <Crop className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleCompare}
          title="A/B 분할 비교 (원본 vs 편집본)"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden sm:block ${
            isCompareActive ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleLoupe}
          title="색상 스포이드 / 10배율 돋보기 (P)"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden sm:block ${
            isLoupeActive ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
          }`}
        >
          <Pipette className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleHistogram}
          title="RGB 히스토그램 토글 (H)"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden md:block ${
            isHistogramOpen ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleInfo}
          title="이미지 세부 정보 및 EXIF (I)"
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            isInfoOpen ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
          }`}
        >
          <Info className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleEdit}
          title="편집 사이드바 (E)"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded transition-colors cursor-pointer font-medium ${
            isEditOpen ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">편집기</span>
        </button>

        <button
          onClick={onOpenBatchProcess}
          title="라이브러리 전체/선택 이미지에 현재 필터 및 회전 일괄 적용 (B)"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-neutral-800 text-blue-400 hover:text-blue-300 font-medium transition-colors cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden sm:inline">일괄 처리</span>
        </button>

        <div className="h-4 w-px bg-neutral-800 mx-1" />

        <button
          onClick={onOpenExport}
          title="이미지 내보내기 및 포맷 변환 (Ctrl+S)"
          className="flex items-center gap-1 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors cursor-pointer shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden md:inline">내보내기</span>
        </button>
      </div>
    </div>
  );
};

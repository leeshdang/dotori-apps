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
  HelpCircle,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  ArrowLeft,
  ArrowRight,
  ArrowUp
} from 'lucide-react';
import { DotoriMenuButton, DotoriMenuButtonProps } from './DotoriMenuButton';

interface ToolbarProps {
  theme?: 'dotori' | 'fresh-white';
  onToggleTheme?: () => void;
  onOpenShortcuts?: () => void;
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
  onOpenFileClick?: () => void;
  onOpenFolderClick?: () => void;
  canGoBackFolder?: boolean;
  canGoForwardFolder?: boolean;
  canGoUpFolder?: boolean;
  upFolderTitle?: string;
  onFolderBack?: () => void;
  onFolderForward?: () => void;
  onFolderUp?: () => void;
  menuProps?: DotoriMenuButtonProps;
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
  theme = 'fresh-white',
  onToggleTheme,
  onOpenShortcuts,
  onToggleFullscreen,
  isFullscreen = false,
  onOpenFileClick,
  onOpenFolderClick,
  canGoBackFolder = false,
  canGoForwardFolder = false,
  canGoUpFolder = false,
  upFolderTitle = '상위 폴더로 이동',
  onFolderBack,
  onFolderForward,
  onFolderUp,
  menuProps,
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
  const isLight = theme === 'fresh-white';
  const btnHoverCls = isLight
    ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950'
    : 'hover:bg-neutral-800 text-neutral-300';
  const dividerCls = isLight ? 'h-4 w-px bg-slate-200 mx-1' : 'h-4 w-px bg-neutral-800 mx-1';

  return (
    <div
      className={`w-full h-11 border-b px-2 flex items-center justify-between overflow-x-auto text-xs z-30 scrollbar-none ${
        isLight
          ? 'border-slate-200 bg-white/95 text-slate-800 shadow-xs'
          : 'border-neutral-800 bg-neutral-900/90 mica-backdrop text-neutral-200'
      }`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          onOpenFiles(e.target.files);
          e.target.value = '';
        }}
        multiple
        accept="image/*,.heic,.avif"
        className="hidden"
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={(e) => {
          onOpenFiles(e.target.files);
          e.target.value = '';
        }}
        // @ts-expect-error webkitdirectory is standard in Chromium browsers
        webkitdirectory=""
        className="hidden"
      />

      {/* Left Group: Hamburger Menu, Folder History & Up, Open Files & Navigation */}
      <div className="flex items-center gap-1 shrink-0">
        <DotoriMenuButton theme={theme} {...menuProps} />

        <div className={dividerCls} />

        {/* Folder Back / Forward / Up Navigation */}
        <button
          type="button"
          onClick={onFolderBack}
          disabled={!canGoBackFolder}
          title="이전 폴더"
          className={`p-1.5 rounded transition-colors ${
            canGoBackFolder
              ? `cursor-pointer ${btnHoverCls}`
              : isLight
                ? 'text-slate-300 opacity-50 cursor-not-allowed'
                : 'text-neutral-600 opacity-45 cursor-not-allowed'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onFolderForward}
          disabled={!canGoForwardFolder}
          title="이후 폴더"
          className={`p-1.5 rounded transition-colors ${
            canGoForwardFolder
              ? `cursor-pointer ${btnHoverCls}`
              : isLight
                ? 'text-slate-300 opacity-50 cursor-not-allowed'
                : 'text-neutral-600 opacity-45 cursor-not-allowed'
          }`}
        >
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onFolderUp}
          disabled={!canGoUpFolder}
          title={upFolderTitle}
          className={`p-1.5 rounded transition-colors ${
            canGoUpFolder
              ? `cursor-pointer ${btnHoverCls}`
              : isLight
                ? 'text-slate-300 opacity-50 cursor-not-allowed'
                : 'text-neutral-600 opacity-45 cursor-not-allowed'
          }`}
        >
          <ArrowUp className="w-4 h-4" />
        </button>

        <div className={dividerCls} />

        <button
          onClick={() => (onOpenFileClick ? onOpenFileClick() : fileInputRef.current?.click())}
          title="파일 열기 (Ctrl+O)"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <FolderOpen className="w-4 h-4 text-blue-400" />
          <span className="font-medium hidden sm:inline">열기</span>
        </button>

        <button
          onClick={() => (onOpenFolderClick ? onOpenFolderClick() : folderInputRef.current?.click())}
          title="폴더 단위로 열기"
          className={`px-2 py-1.5 rounded transition-colors cursor-pointer hidden md:flex items-center gap-1 ${
            isLight
              ? 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
              : 'hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>폴더</span>
        </button>

        <button
          onClick={onLoadSamples}
          title="고화질 샘플 갤러리 로드"
          className={`px-2 py-1.5 rounded transition-colors cursor-pointer flex items-center gap-1 ${
            isLight
              ? 'hover:bg-amber-50 text-amber-600 hover:text-amber-700'
              : 'hover:bg-neutral-800 text-amber-400 hover:text-amber-300'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">샘플</span>
        </button>

        <div className={dividerCls} />

        {/* Previous & Next */}
        <button
          onClick={onPrevious}
          disabled={totalImages <= 1}
          title="이전 이미지 (Left Arrow)"
          className={`p-1.5 rounded disabled:opacity-40 transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className={`px-1 text-[11px] font-mono tabular-nums ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
          {totalImages > 0 ? `${currentIndex + 1}/${totalImages}` : '0/0'}
        </span>

        <button
          onClick={onNext}
          disabled={totalImages <= 1}
          title="다음 이미지 (Right Arrow / Space)"
          className={`p-1.5 rounded disabled:opacity-40 transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Center Group: Zoom & Transforms */}
      <div className="flex items-center gap-1 shrink-0 mx-2">
        <button
          onClick={onZoomOut}
          title="축소 (-)"
          className={`p-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={onResetZoom}
          title="원본 크기 (100% / 0)"
          className={`px-2 py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${btnHoverCls}`}
        >
          {Math.round(zoomPercent)}%
        </button>

        <button
          onClick={onZoomIn}
          title="확대 (+)"
          className={`p-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className={dividerCls} />

        {/* Rotate & Flip */}
        <button
          onClick={onRotateLeft}
          title="반시계 90° 회전"
          className={`p-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onRotateRight}
          title="시계 90° 회전"
          className={`p-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onFlipHorizontal}
          title="좌우 반전"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden sm:block ${btnHoverCls}`}
        >
          <FlipHorizontal className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onFlipVertical}
          title="상하 반전"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden md:block ${btnHoverCls}`}
        >
          <FlipVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right Group: Features & Export */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onToggleCrop}
          title="영역 지정 자르기 (C) — 드래그하여 영역 선택 후 적용"
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            isCropActive ? 'bg-blue-600 text-white' : btnHoverCls
          }`}
        >
          <Crop className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleCompare}
          title="원본 / 편집본 좌우 분할 비교 (파란 선 드래그)"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden sm:block ${
            isCompareActive ? 'bg-blue-600 text-white' : btnHoverCls
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleLoupe}
          title="색상 스포이드 / 10배율 돋보기 (P)"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden sm:block ${
            isLoupeActive ? 'bg-blue-600 text-white' : btnHoverCls
          }`}
        >
          <Pipette className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleHistogram}
          title="RGB 히스토그램 토글 (H)"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden md:block ${
            isHistogramOpen ? 'bg-blue-600 text-white' : btnHoverCls
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleInfo}
          title="이미지 세부 정보 및 EXIF (I)"
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            isInfoOpen ? 'bg-blue-600 text-white' : btnHoverCls
          }`}
        >
          <Info className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleEdit}
          title="편집 사이드바 (E)"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded transition-colors cursor-pointer font-medium ${
            isEditOpen ? 'bg-blue-600 text-white' : btnHoverCls
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">편집기</span>
        </button>

        <div className={dividerCls} />

        <button
          onClick={onStartSlideshow}
          title="슬라이드쇼 시작 (F5 / Space)"
          className={`p-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <Play className="w-3.5 h-3.5 text-emerald-500" />
        </button>

        <button
          onClick={onOpenShortcuts}
          title="환경설정 / 단축키 설정"
          className={`p-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleTheme}
          title={isLight ? '도토리 테마로 전환' : 'Fresh white 테마로 전환'}
          className={`p-1.5 rounded transition-colors cursor-pointer ${btnHoverCls}`}
        >
          {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={onToggleFullscreen}
          title="전체화면 (F / F11)"
          className={`p-1.5 rounded transition-colors cursor-pointer hidden sm:block ${btnHoverCls}`}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>

        <div className={dividerCls} />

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

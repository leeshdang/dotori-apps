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

import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  FolderOpen,
  Save,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Crop,
  Layers,
  ChevronRight,
  Info,
  Check,
  ArrowUpDown,
  LayoutGrid,
  Eye,
  SlidersHorizontal,
  Sliders,
  Palette,
  Settings,
  Sun,
  Moon,
} from 'lucide-react';

export type SortCriteria = 'name-asc' | 'name-desc' | 'date-asc' | 'date-desc' | 'size-asc' | 'size-desc';
export type ViewMode = 'fit' | 'original' | 'compare';

export interface DotoriMenuButtonProps {
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
  onOpenFiles?: () => void;
  onSaveAs?: () => void;
  onOpenBatchProcess?: () => void;
  onRotateCw?: () => void;
  onRotateCcw?: () => void;
  onFlipH?: () => void;
  onFlipV?: () => void;
  onToggleCrop?: () => void;
  onToggleEdit?: () => void;
  onOpenAbout?: () => void;
  onOpenSettings?: () => void;
  currentSort?: SortCriteria;
  onSetSort?: (sort: SortCriteria) => void;
  viewMode?: ViewMode;
  onSetViewMode?: (mode: ViewMode) => void;
  isFilmstripVisible?: boolean;
  onToggleFilmstrip?: () => void;
  isThumbnailGrid?: boolean;
  onToggleThumbnailGrid?: () => void;
  isHistogramOpen?: boolean;
  onToggleHistogram?: () => void;
  isInfoOpen?: boolean;
  onToggleInfo?: () => void;
}

export const DotoriMenuButton: React.FC<DotoriMenuButtonProps> = ({
  theme = 'fresh-white',
  onSelectTheme,
  onOpenFiles,
  onSaveAs,
  onOpenBatchProcess,
  onRotateCw,
  onRotateCcw,
  onFlipH,
  onFlipV,
  onToggleCrop,
  onToggleEdit,
  onOpenAbout,
  onOpenSettings,
  currentSort = 'name-asc',
  onSetSort,
  viewMode = 'fit',
  onSetViewMode,
  isFilmstripVisible = true,
  onToggleFilmstrip,
  isThumbnailGrid = false,
  onToggleThumbnailGrid,
  isHistogramOpen = false,
  onToggleHistogram,
  isInfoOpen = false,
  onToggleInfo,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<'none' | 'edit' | 'view'>('none');
  const [activeViewSubmenu, setActiveViewSubmenu] = useState<'none' | 'viewType' | 'sortType'>('none');
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 44, left: 8 });
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const isLight = theme === 'fresh-white';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
        setActiveSubmenu('none');
        setActiveViewSubmenu('none');
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleToggleMenu = () => {
    if (!isMenuOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 6, left: rect.left });
    }
    setIsMenuOpen((prev) => !prev);
    setActiveSubmenu('none');
    setActiveViewSubmenu('none');
  };

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
    setActiveSubmenu('none');
    setActiveViewSubmenu('none');
  };

  const panelCls = isLight
    ? 'bg-white/98 backdrop-blur-xl border border-slate-200 text-slate-800 shadow-2xl shadow-slate-300/60'
    : 'bg-neutral-900/98 backdrop-blur-xl border border-neutral-700/80 text-neutral-200 shadow-2xl';
  const dividerCls = isLight ? 'my-1 border-t border-slate-200/90' : 'my-1 border-t border-neutral-800/80';
  const itemHoverCls = isLight
    ? 'hover:bg-slate-100 hover:text-slate-900'
    : 'hover:bg-neutral-800 hover:text-neutral-100';

  return (
    <div className="relative flex items-center" ref={containerRef}>
      <button
        ref={buttonRef}
        onClick={handleToggleMenu}
        aria-label="메뉴"
        title="메뉴 열기 (탐색기, 편집, 보기, 환경설정, About)"
        className={`p-1.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
          isMenuOpen
            ? isLight
              ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-300'
              : 'bg-neutral-800 text-amber-400 ring-1 ring-amber-500/40'
            : isLight
              ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-950'
              : 'hover:bg-neutral-800 text-neutral-300 hover:text-white'
        }`}
      >
        <Menu className="w-4 h-4" />
      </button>

      {isMenuOpen && (
        <div
          style={{ position: 'fixed', top: menuPos.top, left: menuPos.left }}
          className={`w-56 rounded-xl py-1.5 z-[9999] text-xs select-none ${panelCls}`}
        >
          {/* Header inside menu */}
          <div
            className={`px-3 py-1.5 border-b flex items-center justify-between text-[11px] ${
              isLight ? 'border-slate-200 text-slate-500' : 'border-neutral-800/80 text-neutral-400'
            }`}
          >
            <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-neutral-200'}`}>
              도토리 메뉴
            </span>
            <span className="text-[10px] text-indigo-500 font-mono font-semibold">DIV</span>
          </div>

          {/* 1. 탐색기 */}
          <div className="relative my-0.5">
            <button
              onMouseEnter={() => {
                setActiveSubmenu('none');
                setActiveViewSubmenu('none');
              }}
              onClick={() => {
                handleCloseMenu();
                onOpenFiles?.();
              }}
              className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                isLight
                  ? 'hover:bg-blue-50 hover:text-blue-700'
                  : 'hover:bg-blue-600/20 hover:text-blue-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <FolderOpen className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium">탐색기</span>
              </div>
              <span className={`text-[10px] font-mono ${isLight ? 'text-slate-400' : 'text-neutral-500'}`}>
                Ctrl+O
              </span>
            </button>
          </div>

          {/* 2. 편집 */}
          <div
            className="relative my-0.5"
            onMouseEnter={() => {
              setActiveSubmenu('edit');
              setActiveViewSubmenu('none');
            }}
          >
            <button
              onClick={() => setActiveSubmenu(activeSubmenu === 'edit' ? 'none' : 'edit')}
              className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                activeSubmenu === 'edit'
                  ? isLight
                    ? 'bg-amber-50 text-amber-700 font-medium'
                    : 'bg-amber-600/20 text-amber-300 font-medium'
                  : itemHoverCls
              }`}
            >
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-amber-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium">편집</span>
              </div>
              <ChevronRight className="w-3 h-3 opacity-60 group-hover:text-amber-500 transition-colors" />
            </button>

            {activeSubmenu === 'edit' && (
              <div className={`absolute left-full top-0 ml-1 w-56 rounded-xl py-1.5 z-[9999] ${panelCls}`}>
                <div
                  className={`px-3 py-1 border-b text-[10px] font-semibold uppercase tracking-wider ${
                    isLight ? 'border-slate-200 text-slate-500' : 'border-neutral-800 text-neutral-400'
                  }`}
                >
                  편집 도구
                </div>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onSaveAs?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer font-medium group ${
                    isLight
                      ? 'text-emerald-700 hover:bg-emerald-50'
                      : 'text-emerald-400 hover:bg-emerald-600/20 hover:text-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Save className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                    <span>다른 이름으로 저장...</span>
                  </div>
                  <span className="text-[10px] opacity-60 font-mono">Ctrl+S</span>
                </button>

                <div className={dividerCls} />

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onOpenBatchProcess?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer font-medium group ${
                    isLight
                      ? 'text-purple-700 hover:bg-purple-50'
                      : 'text-purple-300 hover:bg-purple-600/20 hover:text-purple-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-purple-500 group-hover:scale-110 transition-transform" />
                    <span>일괄 편집하기 (Batch)...</span>
                  </div>
                  <span className="text-[10px] text-purple-500 font-mono">다중</span>
                </button>

                <div className={dividerCls} />

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onToggleCrop?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${itemHoverCls}`}
                >
                  <div className="flex items-center gap-2">
                    <Crop className="w-3.5 h-3.5 opacity-70 group-hover:text-amber-500 transition-colors" />
                    <span>자르기 (Crop)</span>
                  </div>
                  <span className="text-[10px] opacity-55 font-mono">C</span>
                </button>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onRotateCw?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${itemHoverCls}`}
                >
                  <div className="flex items-center gap-2">
                    <RotateCw className="w-3.5 h-3.5 opacity-70 group-hover:text-blue-500 transition-colors" />
                    <span>시계방향 90° 회전</span>
                  </div>
                  <span className="text-[10px] opacity-55 font-mono">R</span>
                </button>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onRotateCcw?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${itemHoverCls}`}
                >
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-3.5 h-3.5 opacity-70 group-hover:text-blue-500 transition-colors" />
                    <span>반시계방향 90° 회전</span>
                  </div>
                  <span className="text-[10px] opacity-55 font-mono">L</span>
                </button>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onFlipH?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${itemHoverCls}`}
                >
                  <div className="flex items-center gap-2">
                    <FlipHorizontal className="w-3.5 h-3.5 opacity-70 group-hover:text-emerald-500 transition-colors" />
                    <span>좌우 반전 (대칭)</span>
                  </div>
                  <span className="text-[10px] opacity-55 font-mono">H</span>
                </button>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onFlipV?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${itemHoverCls}`}
                >
                  <div className="flex items-center gap-2">
                    <FlipVertical className="w-3.5 h-3.5 opacity-70 group-hover:text-emerald-500 transition-colors" />
                    <span>상하 반전 (대칭)</span>
                  </div>
                  <span className="text-[10px] opacity-55 font-mono">V</span>
                </button>

                <div className={dividerCls} />

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onToggleEdit?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${itemHoverCls}`}
                >
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-3.5 h-3.5 opacity-70 group-hover:text-blue-500 transition-colors" />
                    <span>보정 스튜디오 열기</span>
                  </div>
                  <span className="text-[10px] opacity-55 font-mono">E</span>
                </button>
              </div>
            )}
          </div>

          {/* 3. 보기 */}
          <div
            className="relative my-0.5"
            onMouseEnter={() => {
              setActiveSubmenu('view');
            }}
          >
            <button
              onClick={() => setActiveSubmenu(activeSubmenu === 'view' ? 'none' : 'view')}
              className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                activeSubmenu === 'view'
                  ? isLight
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'bg-blue-600/20 text-blue-300 font-medium'
                  : itemHoverCls
              }`}
            >
              <div className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium">보기</span>
              </div>
              <ChevronRight className="w-3 h-3 opacity-60 group-hover:text-blue-500 transition-colors" />
            </button>

            {activeSubmenu === 'view' && (
              <div className={`absolute left-full top-0 ml-1 w-52 rounded-xl py-1.5 z-[9999] ${panelCls}`}>
                <div
                  className={`px-3 py-1 border-b text-[10px] font-semibold uppercase tracking-wider ${
                    isLight ? 'border-slate-200 text-slate-500' : 'border-neutral-800 text-neutral-400'
                  }`}
                >
                  보기 옵션
                </div>

                <div
                  className="relative my-0.5"
                  onMouseEnter={() => setActiveViewSubmenu('viewType')}
                >
                  <button
                    onClick={() => setActiveViewSubmenu(activeViewSubmenu === 'viewType' ? 'none' : 'viewType')}
                    className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                      activeViewSubmenu === 'viewType'
                        ? isLight
                          ? 'bg-slate-100 text-blue-600 font-medium'
                          : 'bg-neutral-800 text-blue-300 font-medium'
                        : itemHoverCls
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="w-3.5 h-3.5 text-cyan-500" />
                      <span>보기 형식</span>
                    </div>
                    <ChevronRight className="w-3 h-3 opacity-60 group-hover:text-cyan-500" />
                  </button>

                  {activeViewSubmenu === 'viewType' && (
                    <div className={`absolute left-full top-0 ml-1 w-44 rounded-xl py-1.5 z-[9999] ${panelCls}`}>
                      <button
                        onClick={() => {
                          onSetViewMode?.('fit');
                          handleCloseMenu();
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                      >
                        <span>화면에 맞추기</span>
                        {viewMode === 'fit' && <Check className="w-3.5 h-3.5 text-blue-500" />}
                      </button>
                      <button
                        onClick={() => {
                          onSetViewMode?.('original');
                          handleCloseMenu();
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                      >
                        <span>원본 100% (1:1)</span>
                        {viewMode === 'original' && <Check className="w-3.5 h-3.5 text-blue-500" />}
                      </button>
                      <button
                        onClick={() => {
                          onSetViewMode?.('compare');
                          handleCloseMenu();
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                      >
                        <span>원본 비교 분할 뷰</span>
                        {viewMode === 'compare' && <Check className="w-3.5 h-3.5 text-blue-500" />}
                      </button>
                    </div>
                  )}
                </div>

                <div
                  className="relative my-0.5"
                  onMouseEnter={() => setActiveViewSubmenu('sortType')}
                >
                  <button
                    onClick={() => setActiveViewSubmenu(activeViewSubmenu === 'sortType' ? 'none' : 'sortType')}
                    className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                      activeViewSubmenu === 'sortType'
                        ? isLight
                          ? 'bg-slate-100 text-blue-600 font-medium'
                          : 'bg-neutral-800 text-blue-300 font-medium'
                        : itemHoverCls
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ArrowUpDown className="w-3.5 h-3.5 text-emerald-500" />
                      <span>정렬 방법</span>
                    </div>
                    <ChevronRight className="w-3 h-3 opacity-60 group-hover:text-emerald-500" />
                  </button>

                  {activeViewSubmenu === 'sortType' && (
                    <div className={`absolute left-full top-0 ml-1 w-44 rounded-xl py-1.5 z-[9999] ${panelCls}`}>
                      <button
                        onClick={() => {
                          onSetSort?.('name-asc');
                          handleCloseMenu();
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                      >
                        <span>이름 오름차순 (A-Z)</span>
                        {currentSort === 'name-asc' && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                      </button>
                      <button
                        onClick={() => {
                          onSetSort?.('name-desc');
                          handleCloseMenu();
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                      >
                        <span>이름 내림차순 (Z-A)</span>
                        {currentSort === 'name-desc' && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                      </button>
                      <button
                        onClick={() => {
                          onSetSort?.('date-desc');
                          handleCloseMenu();
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                      >
                        <span>최신 수정일 순</span>
                        {currentSort === 'date-desc' && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                      </button>
                      <button
                        onClick={() => {
                          onSetSort?.('size-desc');
                          handleCloseMenu();
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                      >
                        <span>파일 크기 큰 순</span>
                        {currentSort === 'size-desc' && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                      </button>
                    </div>
                  )}
                </div>

                <div className={dividerCls} />

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onToggleThumbnailGrid?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                >
                  <span>전체 썸네일 보기</span>
                  <span className="text-[10px] opacity-60">
                    {isThumbnailGrid ? '해제' : '전환'} (Enter)
                  </span>
                </button>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onToggleFilmstrip?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                >
                  <span>하단 섬네일 바</span>
                  <span className="text-[10px] opacity-60">{isFilmstripVisible ? '숨기기' : '표시'} (T)</span>
                </button>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onToggleHistogram?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                >
                  <span>히스토그램 분석기</span>
                  {isHistogramOpen && <Check className="w-3.5 h-3.5 text-blue-500" />}
                </button>

                <button
                  onClick={() => {
                    handleCloseMenu();
                    onToggleInfo?.();
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer ${itemHoverCls}`}
                >
                  <span>EXIF 정보 패널</span>
                  {isInfoOpen && <Check className="w-3.5 h-3.5 text-blue-500" />}
                </button>
              </div>
            )}
          </div>

          <div className={dividerCls} />

          {/* 테마 선택 */}
          <div className={`px-3 py-2 border-b my-1 ${isLight ? 'border-slate-200' : 'border-neutral-800/80'}`}>
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
              <span className="flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-amber-500" />
                <span>테마 선택</span>
              </span>
              <span className="text-[10px] text-indigo-500 font-normal">
                {isLight ? 'Fresh white' : '도토리 테마'}
              </span>
            </div>
            <div
              className={`grid grid-cols-2 gap-1.5 p-1 rounded-lg border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-neutral-800'
              }`}
            >
              <button
                onClick={() => onSelectTheme?.('dotori')}
                className={`flex items-center justify-center gap-1.5 py-1 px-2 rounded text-[11px] font-medium transition cursor-pointer ${
                  theme === 'dotori'
                    ? 'bg-amber-600 text-white shadow-sm font-bold'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
              >
                <Moon className={`w-3 h-3 ${theme === 'dotori' ? 'text-amber-200' : 'text-amber-500'}`} />
                <span>도토리</span>
              </button>
              <button
                onClick={() => onSelectTheme?.('fresh-white')}
                className={`flex items-center justify-center gap-1.5 py-1 px-2 rounded text-[11px] font-medium transition cursor-pointer ${
                  isLight
                    ? 'bg-blue-600 text-white shadow-sm font-bold'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
              >
                <Sun className={`w-3 h-3 ${isLight ? 'text-yellow-200' : 'text-yellow-300'}`} />
                <span>Fresh white</span>
              </button>
            </div>
          </div>

          {/* 환경설정 (단축키) */}
          <div className="my-0.5">
            <button
              onMouseEnter={() => {
                setActiveSubmenu('none');
                setActiveViewSubmenu('none');
              }}
              onClick={() => {
                handleCloseMenu();
                onOpenSettings?.();
              }}
              className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${itemHoverCls}`}
            >
              <div className="flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-blue-500 group-hover:rotate-45 transition-transform" />
                <span className="font-medium">환경설정 (단축키)</span>
              </div>
              <span className="text-[10px] opacity-55 font-mono">?</span>
            </button>
          </div>

          {/* About */}
          <div className="my-0.5">
            <button
              onMouseEnter={() => {
                setActiveSubmenu('none');
                setActiveViewSubmenu('none');
              }}
              onClick={() => {
                handleCloseMenu();
                onOpenAbout?.();
              }}
              className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                isLight ? 'hover:bg-amber-50 hover:text-amber-800' : 'hover:bg-amber-600/20 hover:text-amber-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-amber-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium">About (정보)</span>
              </div>
              <span className="text-[10px] text-amber-500">DIV</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

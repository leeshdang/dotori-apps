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
  Code2, 
  Sun, 
  Moon, 
  HelpCircle, 
  Maximize2, 
  Minimize2, 
  Minus, 
  Square, 
  X,
  Play,
  Sliders,
  MonitorDown,
  FolderOpen,
  Folder,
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
  FileImage,
  Eye,
  SlidersHorizontal,
  Sparkles,
  ExternalLink,
  Palette,
  Settings
} from 'lucide-react';

export type SortCriteria = 'name-asc' | 'name-desc' | 'date-asc' | 'date-desc' | 'size-asc' | 'size-desc';
export type ViewMode = 'fit' | 'original' | 'compare';

interface TitleBarProps {
  currentFileName: string;
  zoomPercent: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  theme?: 'dotori' | 'fresh-white';
  onSelectTheme?: (theme: 'dotori' | 'fresh-white') => void;
  onOpenWpfStudio: () => void;
  onOpenShortcuts: () => void;
  onToggleFullscreen: () => void;
  isFullscreen: boolean;
  onStartSlideshow: () => void;
  isEditOpen: boolean;
  onToggleEdit: () => void;
  onInstallApp?: () => void;
  // New handlers for Dotori Menu
  onOpenFiles?: () => void;
  onOpenFolder?: () => void;
  onSaveAs?: () => void;
  onOpenBatchProcess?: () => void;
  onRotateCw?: () => void;
  onRotateCcw?: () => void;
  onFlipH?: () => void;
  onFlipV?: () => void;
  onToggleCrop?: () => void;
  onResetFilters?: () => void;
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

export const TitleBar: React.FC<TitleBarProps> = ({
  currentFileName,
  zoomPercent,
  isDarkMode,
  onToggleTheme,
  theme = 'dotori',
  onSelectTheme,
  onOpenWpfStudio,
  onOpenShortcuts,
  onToggleFullscreen,
  isFullscreen,
  onStartSlideshow,
  isEditOpen,
  onToggleEdit,
  onInstallApp,
  onOpenFiles,
  onOpenFolder,
  onSaveAs,
  onOpenBatchProcess,
  onRotateCw,
  onRotateCcw,
  onFlipH,
  onFlipV,
  onToggleCrop,
  onResetFilters,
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
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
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

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
    setActiveSubmenu('none');
    setActiveViewSubmenu('none');
  };
  return (
    <header className="h-10 w-full flex items-center justify-between px-3 select-none text-xs border-b transition-colors z-40 bg-neutral-900 border-neutral-800 text-neutral-300">
      {/* Zone 1: Brand & Current File with Dotori Acorn Menu */}
      <div className="flex items-center gap-2.5 min-w-0 relative" ref={menuRef}>
        {/* Dotori Acorn App Icon & Main Menu Trigger */}
        <button
          onClick={() => {
            setIsMenuOpen(!isMenuOpen);
            setActiveSubmenu('none');
            setActiveViewSubmenu('none');
          }}
          title="도토리 메뉴 열기 (탐색기, 편집, 보기, About)"
          className={`flex items-center gap-1.5 p-1 -m-1 rounded-lg transition-all cursor-pointer ${
            isMenuOpen 
              ? 'bg-amber-500/20 ring-1 ring-amber-500/50 shadow-sm' 
              : 'hover:bg-neutral-800/80 active:scale-95'
          }`}
        >
          <img
            src="./icon.png"
            alt="Dotori Icon"
            className="w-5 h-5 rounded shadow-sm shrink-0 transition-transform hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = './favicon.png';
            }}
          />
        </button>

        {/* ========================================================================= */}
        {/* 1단계 메인 메뉴: 탐색기 / 편집 / 보기 / About */}
        {/* ========================================================================= */}
        {isMenuOpen && (
          <div 
            className="absolute top-8 left-0 w-52 bg-neutral-900/98 backdrop-blur-xl border border-neutral-700/80 rounded-xl shadow-2xl py-1.5 z-50 text-neutral-200 select-none animate-fadeIn"
            style={{ filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.65))' }}
          >
            {/* 앱 브랜드 헤더 */}
            <div className="px-3 py-1.5 border-b border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400">
              <span className="font-semibold text-neutral-200">도토리 메뉴</span>
              <span className="text-[10px] text-amber-400 font-mono">Dotori IV</span>
            </div>

            {/* 1. 탐색기 (서브메뉴 또는 빠른 열기 트리거) */}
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
                className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-600/20 hover:text-blue-300 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">탐색기</span>
                </div>
                <span className="text-[10px] text-neutral-500 font-mono">Ctrl+O</span>
              </button>
            </div>

            {/* 2. 편집 (마우스 호버/클릭 시 우측 2단계 서브메뉴 펼쳐짐) */}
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
                    ? 'bg-amber-600/20 text-amber-300 font-medium' 
                    : 'hover:bg-neutral-800 hover:text-neutral-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">편집</span>
                </div>
                <ChevronRight className="w-3 h-3 text-neutral-500 group-hover:text-amber-400 transition-colors" />
              </button>

              {/* [편집 서브메뉴: 자르기, 회전, 대칭, 일괄 편집, 다른 이름으로 저장 (Ctrl+S)] */}
              {activeSubmenu === 'edit' && (
                <div 
                  className="absolute left-full top-0 ml-1 w-56 bg-neutral-900/98 backdrop-blur-xl border border-neutral-700/80 rounded-xl shadow-2xl py-1.5 z-50 text-neutral-200 animate-fadeIn"
                  style={{ filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.65))' }}
                >
                  <div className="px-3 py-1 border-b border-neutral-800 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                    편집 도구
                  </div>

                  {/* 다른 이름으로 저장 (Ctrl+S) */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onSaveAs?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-emerald-600/20 hover:text-emerald-300 transition-colors cursor-pointer text-emerald-400 font-medium group"
                  >
                    <div className="flex items-center gap-2">
                      <Save className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                      <span>다른 이름으로 저장...</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">Ctrl+S</span>
                  </button>

                  <div className="my-1 border-t border-neutral-800/80" />

                  {/* 일괄 편집하기 (Batch Processing) */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onOpenBatchProcess?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-purple-600/20 hover:text-purple-300 transition-colors cursor-pointer text-purple-300 font-medium group"
                  >
                    <div className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-purple-400 group-hover:scale-110 transition-transform" />
                      <span>일괄 편집하기 (Batch)...</span>
                    </div>
                    <span className="text-[10px] text-purple-400/80 font-mono">다중</span>
                  </button>

                  <div className="my-1 border-t border-neutral-800/80" />

                  {/* 자르기 (Crop) */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onToggleCrop?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-neutral-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <Crop className="w-3.5 h-3.5 text-neutral-400 group-hover:text-amber-400 transition-colors" />
                      <span>자르기 (Crop)</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">C</span>
                  </button>

                  {/* 회전 시계방향 90° */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onRotateCw?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-neutral-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <RotateCw className="w-3.5 h-3.5 text-neutral-400 group-hover:text-blue-400 transition-colors" />
                      <span>시계방향 90° 회전</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">R</span>
                  </button>

                  {/* 회전 반시계방향 90° */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onRotateCcw?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-neutral-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <RotateCcw className="w-3.5 h-3.5 text-neutral-400 group-hover:text-blue-400 transition-colors" />
                      <span>반시계방향 90° 회전</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">L</span>
                  </button>

                  {/* 좌우 반전 */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onFlipH?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-neutral-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <FlipHorizontal className="w-3.5 h-3.5 text-neutral-400 group-hover:text-emerald-400 transition-colors" />
                      <span>좌우 반전 (대칭)</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">H</span>
                  </button>

                  {/* 상하 반전 */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onFlipV?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-neutral-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <FlipVertical className="w-3.5 h-3.5 text-neutral-400 group-hover:text-emerald-400 transition-colors" />
                      <span>상하 반전 (대칭)</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">V</span>
                  </button>

                  <div className="my-1 border-t border-neutral-800/80" />

                  {/* 세부 필터/보정 사이드바 열기 */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onToggleEdit();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-neutral-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-400 group-hover:text-blue-400 transition-colors" />
                      <span>보정 스튜디오 열기</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">E</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. 보기 (마우스 호버/클릭 시 우측 2단계 서브메뉴 펼쳐짐) */}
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
                    ? 'bg-blue-600/20 text-blue-300 font-medium' 
                    : 'hover:bg-neutral-800 hover:text-neutral-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">보기</span>
                </div>
                <ChevronRight className="w-3 h-3 text-neutral-500 group-hover:text-blue-400 transition-colors" />
              </button>

              {/* [보기 서브메뉴 2단계: 보기 형식, 정렬 방법, 섬네일 토글 등] */}
              {activeSubmenu === 'view' && (
                <div 
                  className="absolute left-full top-0 ml-1 w-52 bg-neutral-900/98 backdrop-blur-xl border border-neutral-700/80 rounded-xl shadow-2xl py-1.5 z-50 text-neutral-200 animate-fadeIn"
                  style={{ filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.65))' }}
                >
                  <div className="px-3 py-1 border-b border-neutral-800 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                    보기 옵션
                  </div>

                  {/* 3-A. 보기 형식 (3단계 서브메뉴) */}
                  <div 
                    className="relative my-0.5"
                    onMouseEnter={() => setActiveViewSubmenu('viewType')}
                  >
                    <button
                      onClick={() => setActiveViewSubmenu(activeViewSubmenu === 'viewType' ? 'none' : 'viewType')}
                      className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                        activeViewSubmenu === 'viewType' ? 'bg-neutral-800 text-blue-300 font-medium' : 'hover:bg-neutral-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <LayoutGrid className="w-3.5 h-3.5 text-cyan-400" />
                        <span>보기 형식</span>
                      </div>
                      <ChevronRight className="w-3 h-3 text-neutral-500 group-hover:text-cyan-400" />
                    </button>

                    {/* [3단계: 보기 형식 서브메뉴 우측 표시] */}
                    {activeViewSubmenu === 'viewType' && (
                      <div 
                        className="absolute left-full top-0 ml-1 w-44 bg-neutral-900/98 backdrop-blur-xl border border-neutral-700/80 rounded-xl shadow-2xl py-1.5 z-50 text-neutral-200 animate-fadeIn"
                        style={{ filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.65))' }}
                      >
                        <button
                          onClick={() => {
                            onSetViewMode?.('fit');
                            handleCloseMenu();
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                        >
                          <span>화면에 맞추기</span>
                          {viewMode === 'fit' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                        </button>
                        <button
                          onClick={() => {
                            onSetViewMode?.('original');
                            handleCloseMenu();
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>원본 100% (1:1)</span>
                          </div>
                          {viewMode === 'original' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                        </button>
                        <button
                          onClick={() => {
                            onSetViewMode?.('compare');
                            handleCloseMenu();
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                        >
                          <span>원본 비교 분할 뷰</span>
                          {viewMode === 'compare' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 3-B. 정렬 방법 (3단계 서브메뉴) */}
                  <div 
                    className="relative my-0.5"
                    onMouseEnter={() => setActiveViewSubmenu('sortType')}
                  >
                    <button
                      onClick={() => setActiveViewSubmenu(activeViewSubmenu === 'sortType' ? 'none' : 'sortType')}
                      className={`w-full px-3 py-1.5 text-left flex items-center justify-between transition-colors cursor-pointer group ${
                        activeViewSubmenu === 'sortType' ? 'bg-neutral-800 text-blue-300 font-medium' : 'hover:bg-neutral-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
                        <span>정렬 방법</span>
                      </div>
                      <ChevronRight className="w-3 h-3 text-neutral-500 group-hover:text-emerald-400" />
                    </button>

                    {/* [3단계: 정렬 방법 서브메뉴 우측 표시] */}
                    {activeViewSubmenu === 'sortType' && (
                      <div 
                        className="absolute left-full top-0 ml-1 w-44 bg-neutral-900/98 backdrop-blur-xl border border-neutral-700/80 rounded-xl shadow-2xl py-1.5 z-50 text-neutral-200 animate-fadeIn"
                        style={{ filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.65))' }}
                      >
                        <button
                          onClick={() => {
                            onSetSort?.('name-asc');
                            handleCloseMenu();
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                        >
                          <span>이름 오름차순 (A-Z)</span>
                          {currentSort === 'name-asc' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                        <button
                          onClick={() => {
                            onSetSort?.('name-desc');
                            handleCloseMenu();
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                        >
                          <span>이름 내림차순 (Z-A)</span>
                          {currentSort === 'name-desc' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                        <button
                          onClick={() => {
                            onSetSort?.('date-desc');
                            handleCloseMenu();
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                        >
                          <span>최신 수정일 순</span>
                          {currentSort === 'date-desc' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                        <button
                          onClick={() => {
                            onSetSort?.('size-desc');
                            handleCloseMenu();
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                        >
                          <span>파일 크기 큰 순</span>
                          {currentSort === 'size-desc' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="my-1 border-t border-neutral-800/80" />

                  {/* 전체화면 썸네일 그리드 보기 (Enter) */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onToggleThumbnailGrid?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>전체 썸네일 보기</span>
                    <span className="text-[10px] text-neutral-400">
                      {isThumbnailGrid ? '해제' : '전환'} (Enter)
                    </span>
                  </button>

                  {/* 하단 섬네일 스트립 표시/숨김 */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onToggleFilmstrip?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>하단 섬네일 바</span>
                    <span className="text-[10px] text-neutral-400">{isFilmstripVisible ? '숨기기' : '표시'} (T)</span>
                  </button>

                  {/* 히스토그램 패널 토글 */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onToggleHistogram?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>히스토그램 분석기</span>
                    {isHistogramOpen && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </button>

                  {/* EXIF 메타데이터 패널 토글 */}
                  <button
                    onClick={() => {
                      handleCloseMenu();
                      onToggleInfo?.();
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>EXIF 정보 패널</span>
                    {isInfoOpen && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </button>
                </div>
              )}
            </div>

            <div className="my-1 border-t border-neutral-800/80" />

            
            {/* 테마 선택 (도토리 테마 vs Fresh white) */}
            <div className="px-3 py-2 border-b border-neutral-800/80 my-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-300 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-amber-400" />
                  테마 선택
                </span>
                <span className="text-[10px] text-amber-400 font-normal">
                  {theme === 'fresh-white' ? 'Fresh white' : '도토리 테마'}
                </span>
              </div>
              <div
                className={`grid grid-cols-2 gap-1.5 p-1 rounded-lg border ${
                  theme === 'fresh-white'
                    ? 'bg-slate-100 border-slate-200'
                    : 'bg-black/40 border-neutral-800'
                }`}
              >
                <button
                  onClick={() => onSelectTheme?.('dotori')}
                  className={`flex items-center justify-center gap-1.5 py-1 px-2 rounded text-[11px] font-medium transition ${
                    theme === 'dotori'
                      ? 'bg-amber-600 text-white shadow-sm font-bold'
                      : theme === 'fresh-white'
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  <Moon className={`w-3 h-3 ${theme === 'dotori' ? 'text-amber-200' : 'text-amber-500'}`} />
                  <span>도토리</span>
                </button>
                <button
                  onClick={() => onSelectTheme?.('fresh-white')}
                  className={`flex items-center justify-center gap-1.5 py-1 px-2 rounded text-[11px] font-medium transition ${
                    theme === 'fresh-white'
                      ? 'bg-blue-600 text-white shadow-sm font-bold'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  <Sun className={`w-3 h-3 ${theme === 'fresh-white' ? 'text-yellow-200' : 'text-yellow-300'}`} />
                  <span>Fresh white</span>
                </button>
              </div>
            </div>

            {/* 3.5. 환경설정 (단축키 및 기본 동작 설정) */}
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
                className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-blue-400 group-hover:rotate-45 transition-transform" />
                  <span className="font-medium">환경설정 (단축키)</span>
                </div>
                <span className="text-[10px] text-neutral-500 font-mono">?</span>
              </button>
            </div>

            {/* 4. About (사이트 링크 및 버전 정보) */}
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
                className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-amber-600/20 hover:text-amber-300 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <Info className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">About (정보)</span>
                </div>
                <span className="text-[10px] text-amber-400/80">Dotori IV</span>
              </button>
            </div>
          </div>
        )}
        
        <span className="font-semibold text-neutral-100 whitespace-nowrap hidden sm:inline">
          Dotori Image Viewer
        </span>

        {currentFileName && (
          <>
            <span className="text-neutral-500 hidden sm:inline">·</span>
            <span className="truncate max-w-[140px] sm:max-w-[240px] md:max-w-[360px] text-neutral-300 font-medium">
              {currentFileName}
            </span>
            <span className="text-neutral-500 text-[11px] font-mono hidden md:inline">
              ({Math.round(zoomPercent)}%)
            </span>
          </>
        )}
      </div>

      {/* Zone 2: Fast Action Badges & Tools */}
      <div className="flex items-center gap-1.5">
        {/* Quick Slideshow Button */}
        <button
          onClick={onStartSlideshow}
          title="슬라이드쇼 시작 (F5 / Space)"
          className="flex items-center gap-1 px-2 py-1 rounded hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden lg:inline">슬라이드쇼</span>
        </button>

        {/* Quick Edit Toggle */}
        <button
          onClick={onToggleEdit}
          title="편집 도구함 토글 (E)"
          className={`flex items-center gap-1 px-2 py-1 rounded transition-colors cursor-pointer ${
            isEditOpen ? 'bg-neutral-800 text-blue-400' : 'hover:bg-neutral-800 text-neutral-300'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">편집</span>
        </button>

        {/* Shortcuts Settings */}
        <button
          onClick={onOpenShortcuts}
          title="환경설정 / 단축키 설정"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>

        {/* Theme Switcher */}
        <button
          onClick={onToggleTheme}
          title={isDarkMode ? 'Fresh white 테마로 전환' : '도토리 테마로 전환'}
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
        >
          {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={onToggleFullscreen}
          title="전체화면 (F / F11)"
          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer hidden sm:block"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Zone 3: Windows 11 Native Window Chrome (Minimize, Maximize, Close) */}
      <div className="flex items-center -mr-3 h-full">
        <button
          onClick={() => {
            const w = window as any;
            if (w.dotoriNative?.minimizeWindow) w.dotoriNative.minimizeWindow();
            else if (w.electronAPI?.minimizeApp) w.electronAPI.minimizeApp();
          }}
          className="w-11 h-full flex items-center justify-center hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
          title="최소화"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onToggleFullscreen}
          className="w-11 h-full flex items-center justify-center hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
          title={isFullscreen ? '이전 크기로 복원' : '전체화면 / 최대화'}
        >
          <Square className="w-3 h-3" />
        </button>
        <button
          onClick={() => {
            const w = window as any;
            if (w.dotoriNative?.closeWindow) w.dotoriNative.closeWindow();
            else if (w.electronAPI?.closeApp) w.electronAPI.closeApp();
            else window.close();
          }}
          className="w-11 h-full flex items-center justify-center hover:bg-red-600 hover:text-white text-neutral-400 transition-colors cursor-pointer"
          title="닫기"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};

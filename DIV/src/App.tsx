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

/**
 * Dotori Image Viewer - Windows 11 Fluent Image Viewer & C# WPF Suite
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  ImageItem, 
  FilterSettings, 
  TransformSettings, 
  CropRect, 
  WatermarkSettings 
} from './types/image';
import { getDefaultSampleGallery } from './utils/proceduralImages';
import { extractExifFromFile } from './utils/exifParser';
import { TitleBar, SortCriteria, ViewMode } from './components/TitleBar';
import { Toolbar } from './components/Toolbar';
import { CanvasViewer } from './components/CanvasViewer';
import { Filmstrip } from './components/Filmstrip';
import { EditPanel } from './components/EditPanel';
import { InfoSidebar } from './components/InfoSidebar';
import { SlideshowModal } from './components/SlideshowModal';
import { WpfStudioModal } from './components/WpfStudioModal';
import { ExportModal } from './components/ExportModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { BatchProcessModal } from './components/BatchProcessModal';
import { InstallModal } from './components/InstallModal';
import { AboutModal } from './components/AboutModal';

const DEFAULT_FILTERS: FilterSettings = {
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

const DEFAULT_TRANSFORM: TransformSettings = {
  rotation: 0,
  flipH: false,
  flipV: false,
};

const DEFAULT_WATERMARK: WatermarkSettings = {
  enabled: false,
  text: '© Dotori Image Viewer',
  fontSize: 28,
  color: '#ffffff',
  opacity: 0.6,
  position: 'bottom-right',
};

export default function App() {
  // Image Collection & Selection
  const [images, setImages] = useState<ImageItem[]>(() => getDefaultSampleGallery());
  const [currentIndex, setCurrentIndex] = useState(0);

  // Edit State
  const [filters, setFilters] = useState<FilterSettings>(DEFAULT_FILTERS);
  const [transform, setTransform] = useState<TransformSettings>(DEFAULT_TRANSFORM);
  const [cropRect, setCropRect] = useState<CropRect | null>(null);
  const [watermark, setWatermark] = useState<WatermarkSettings>(DEFAULT_WATERMARK);

  // Undo / Redo History Stack
  const [history, setHistory] = useState<Array<{ filters: FilterSettings; transform: TransformSettings; cropRect: CropRect | null }>>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Viewport State
  const [zoomScale, setZoomScale] = useState(1.0);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  // Toggles & Modal States
  const [theme, setTheme] = useState<'dotori' | 'fresh-white'>(() => {
    return (localStorage.getItem('dotori_theme') as 'dotori' | 'fresh-white') || 'dotori';
  });
  const isDarkMode = theme === 'dotori';
  const handleToggleTheme = () => {
    setTheme(theme === 'dotori' ? 'fresh-white' : 'dotori');
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('theme-fresh-white', theme === 'fresh-white');
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isHistogramOpen, setIsHistogramOpen] = useState(false);
  const [isCropActive, setIsCropActive] = useState(false);
  const [isCompareActive, setIsCompareActive] = useState(false);
  const [isLoupeActive, setIsLoupeActive] = useState(false);
  const [isFilmstripVisible, setIsFilmstripVisible] = useState(true);

  // Modals
  const [isSlideshowOpen, setIsSlideshowOpen] = useState(false);
  const [isWpfStudioOpen, setIsWpfStudioOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isBatchProcessOpen, setIsBatchProcessOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>('name-asc');
  const [viewMode, setViewMode] = useState<ViewMode>('fit');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleTriggerPwaInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstallModalOpen(false);
      }
    }
  };

  // Drag and drop overlay
  const [isDraggingFileOver, setIsDraggingFileOver] = useState(false);

  const currentImage = images[currentIndex] || null;

  // Auto-fit to screen calculation
  const handleFitToScreen = useCallback(() => {
    if (!currentImage) return;
    const viewportW = window.innerWidth - (isEditOpen ? 320 : 0) - (isInfoOpen ? 320 : 0);
    const viewportH = window.innerHeight - 40 - 44 - (isFilmstripVisible ? 80 : 20);

    const isRotated90 = transform.rotation === 90 || transform.rotation === 270;
    const imgW = isRotated90 ? currentImage.height : currentImage.width;
    const imgH = isRotated90 ? currentImage.width : currentImage.height;

    const scaleX = (viewportW * 0.9) / imgW;
    const scaleY = (viewportH * 0.88) / imgH;
    const fitScale = Math.min(1.0, scaleX, scaleY);

    const finalZoom = Math.max(0.1, fitScale);
    setZoomScale(finalZoom);

    // Center image
    const finalW = imgW * finalZoom;
    const finalH = imgH * finalZoom;
    setPanOffset({
      x: Math.max(20, (viewportW - finalW) / 2),
      y: Math.max(20, (viewportH - finalH) / 2),
    });
  }, [currentImage, transform.rotation, isEditOpen, isInfoOpen, isFilmstripVisible]);

  // Push to history when changes are made
  const pushHistory = (newFilters: FilterSettings, newTransform: TransformSettings, newCrop: CropRect | null) => {
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push({ filters: newFilters, transform: newTransform, cropRect: newCrop });
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const handleFiltersChange = (newFilters: FilterSettings) => {
    setFilters(newFilters);
    pushHistory(newFilters, transform, cropRect);
  };

  const handleTransformChange = (newTransform: TransformSettings) => {
    setTransform(newTransform);
    pushHistory(filters, newTransform, cropRect);
  };

  const handleCropChange = (newCrop: CropRect | null) => {
    setCropRect(newCrop);
    pushHistory(filters, transform, newCrop);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setFilters(prev.filters);
      setTransform(prev.transform);
      setCropRect(prev.cropRect);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setFilters(next.filters);
      setTransform(next.transform);
      setCropRect(next.cropRect);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handleResetAll = () => {
    setFilters(DEFAULT_FILTERS);
    setTransform(DEFAULT_TRANSFORM);
    setCropRect(null);
    setWatermark(DEFAULT_WATERMARK);
    pushHistory(DEFAULT_FILTERS, DEFAULT_TRANSFORM, null);
  };

  // Sorting handler
  const handleSortChange = (newSort: SortCriteria) => {
    setSortCriteria(newSort);
    const sorted = [...images].sort((a, b) => {
      switch (newSort) {
        case 'name-asc':
          return a.name.localeCompare(b.name, undefined, { numeric: true });
        case 'name-desc':
          return b.name.localeCompare(a.name, undefined, { numeric: true });
        case 'date-desc':
          return (b.lastModified || 0) - (a.lastModified || 0);
        case 'date-asc':
          return (a.lastModified || 0) - (b.lastModified || 0);
        case 'size-desc':
          return (b.sizeBytes || 0) - (a.sizeBytes || 0);
        case 'size-asc':
          return (a.sizeBytes || 0) - (b.sizeBytes || 0);
        default:
          return 0;
      }
    });
    setImages(sorted);
    setCurrentIndex(0);
  };

  // View mode handler
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    if (mode === 'fit') {
      setIsCompareActive(false);
      handleFitToScreen();
    } else if (mode === 'original') {
      setIsCompareActive(false);
      setZoomScale(1.0);
    } else if (mode === 'compare') {
      setIsCompareActive(true);
    }
  };

  // Navigation handlers
  const handleNext = useCallback(() => {
    if (images.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrevious = useCallback(() => {
    if (images.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  // Open files handler
  const handleOpenFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newItems: ImageItem[] = [];
    const files = Array.from(fileList);

    let processedCount = 0;
    files.forEach(async (file) => {
      if (!file.type.startsWith('image/') && !file.name.match(/\.(jpg|jpeg|png|webp|gif|svg|bmp|ico|avif)$/i)) {
        processedCount++;
        return;
      }

      // Extract real EXIF metadata from binary buffer
      let extractedExif = null;
      try {
        extractedExif = await extractExifFromFile(file);
      } catch (err) {
        console.warn('EXIF parse error', err);
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        const img = new Image();
        img.onload = () => {
          const extension = file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN';
          const format = ['JPEG', 'JPG', 'PNG', 'WEBP', 'GIF', 'SVG', 'BMP', 'ICO', 'AVIF'].includes(extension)
            ? (extension === 'JPG' ? 'JPEG' : extension) as any
            : 'JPEG';

          newItems.push({
            id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            name: file.name,
            src,
            originalSrc: src,
            width: img.naturalWidth || img.width,
            height: img.naturalHeight || img.height,
            sizeBytes: file.size,
            format,
            lastModified: file.lastModified,
            exif: extractedExif || undefined,
          });

          processedCount++;
          if (processedCount === files.length && newItems.length > 0) {
            setImages((prev) => [...prev, ...newItems]);
            setCurrentIndex(images.length); // jump to first newly added file
          }
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    });
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input box
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.code === 'Numpad3')) {
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.code === 'Numpad9')) {
        handlePrevious();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handlePrevious();
      } else if (e.key === 'F5') {
        e.preventDefault();
        setIsSlideshowOpen((prev) => !prev);
      } else if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        setZoomScale((prev) => Math.min(32, prev * 1.2));
      } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        setZoomScale((prev) => Math.max(0.05, prev * 0.8));
      } else if (e.key === '0' || e.key === '/' || e.code === 'Numpad0' || e.code === 'NumpadDivide') {
        setZoomScale(1.0);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'r') {
        handleTransformChange({ ...transform, rotation: (transform.rotation + 90) % 360 });
      } else if (e.key.toLowerCase() === 'l') {
        handleTransformChange({ ...transform, rotation: (transform.rotation + 270) % 360 });
      } else if (e.key.toLowerCase() === 'h' && !e.ctrlKey) {
        handleTransformChange({ ...transform, flipH: !transform.flipH });
      } else if (e.key.toLowerCase() === 'v' && !e.ctrlKey) {
        handleTransformChange({ ...transform, flipV: !transform.flipV });
      } else if (e.key.toLowerCase() === 't') {
        setIsFilmstripVisible((prev) => !prev);
      } else if (e.key.toLowerCase() === 'e') {
        setIsEditOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'c') {
        setIsCropActive((prev) => !prev);
      } else if (e.key.toLowerCase() === 'p') {
        setIsLoupeActive((prev) => !prev);
      } else if (e.key.toLowerCase() === 'h') {
        setIsHistogramOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'i') {
        setIsInfoOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'b') {
        setIsBatchProcessOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setIsExportOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Escape') {
        setIsSlideshowOpen(false);
        setIsWpfStudioOpen(false);
        setIsExportOpen(false);
        setIsShortcutsOpen(false);
        setIsBatchProcessOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrevious, handleFitToScreen, historyIndex]);

  // Window drag & drop file handling
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFileOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFileOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFileOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleOpenFiles(e.dataTransfer.files);
    }
  };

  // Fullscreen trigger
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-screen h-screen flex flex-col overflow-hidden ${
        isDarkMode ? 'dark bg-neutral-950 text-neutral-100' : 'light bg-neutral-100 text-neutral-900'
      }`}
    >
      {/* Hidden file input for TitleBar explorer menu trigger */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleOpenFiles(e.target.files)}
        multiple
        accept="image/*,.heic,.avif"
        className="hidden"
      />

      {/* 1. Windows 11 Fluent Title Bar with Dotori Menu */}
      <TitleBar
        currentFileName={currentImage?.name || ''}
        zoomPercent={zoomScale * 100}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        theme={theme}
        onSelectTheme={setTheme}
        onOpenWpfStudio={() => setIsWpfStudioOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onToggleFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
        onStartSlideshow={() => setIsSlideshowOpen(true)}
        isEditOpen={isEditOpen}
        onToggleEdit={() => setIsEditOpen(!isEditOpen)}
        onInstallApp={() => setIsInstallModalOpen(true)}
        // Dotori Menu triggers
        onOpenFiles={() => fileInputRef.current?.click()}
        onSaveAs={() => setIsExportOpen(true)}
        onOpenBatchProcess={() => setIsBatchProcessOpen(true)}
        onRotateCw={() => handleTransformChange({ ...transform, rotation: (transform.rotation + 90) % 360 })}
        onRotateCcw={() => handleTransformChange({ ...transform, rotation: (transform.rotation + 270) % 360 })}
        onFlipH={() => handleTransformChange({ ...transform, flipH: !transform.flipH })}
        onFlipV={() => handleTransformChange({ ...transform, flipV: !transform.flipV })}
        onToggleCrop={() => {
          setIsCropActive(!isCropActive);
          if (!isCropActive && !cropRect) {
            setCropRect({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
          }
        }}
        onResetFilters={handleResetAll}
        onOpenAbout={() => setIsAboutOpen(true)}
        currentSort={sortCriteria}
        onSetSort={handleSortChange}
        viewMode={viewMode}
        onSetViewMode={handleViewModeChange}
        isFilmstripVisible={isFilmstripVisible}
        onToggleFilmstrip={() => setIsFilmstripVisible(!isFilmstripVisible)}
        isHistogramOpen={isHistogramOpen}
        onToggleHistogram={() => setIsHistogramOpen(!isHistogramOpen)}
        isInfoOpen={isInfoOpen}
        onToggleInfo={() => setIsInfoOpen(!isInfoOpen)}
      />

      {/* 2. Ribbon Command Bar */}
      <Toolbar
        currentIndex={currentIndex}
        totalImages={images.length}
        zoomPercent={zoomScale * 100}
        onOpenFiles={handleOpenFiles}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onZoomIn={() => setZoomScale((prev) => Math.min(32, prev * 1.25))}
        onZoomOut={() => setZoomScale((prev) => Math.max(0.05, prev * 0.8))}
        onResetZoom={() => setZoomScale(1.0)}
        onFitToScreen={handleFitToScreen}
        onRotateLeft={() => handleTransformChange({ ...transform, rotation: (transform.rotation + 270) % 360 })}
        onRotateRight={() => handleTransformChange({ ...transform, rotation: (transform.rotation + 90) % 360 })}
        onFlipHorizontal={() => handleTransformChange({ ...transform, flipH: !transform.flipH })}
        onFlipVertical={() => handleTransformChange({ ...transform, flipV: !transform.flipV })}
        isCropActive={isCropActive}
        onToggleCrop={() => {
          setIsCropActive(!isCropActive);
          if (!isCropActive && !cropRect) {
            setCropRect({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
          }
        }}
        isEditOpen={isEditOpen}
        onToggleEdit={() => setIsEditOpen(!isEditOpen)}
        isCompareActive={isCompareActive}
        onToggleCompare={() => setIsCompareActive(!isCompareActive)}
        isLoupeActive={isLoupeActive}
        onToggleLoupe={() => setIsLoupeActive(!isLoupeActive)}
        isHistogramOpen={isHistogramOpen}
        onToggleHistogram={() => setIsHistogramOpen(!isHistogramOpen)}
        isInfoOpen={isInfoOpen}
        onToggleInfo={() => setIsInfoOpen(!isInfoOpen)}
        onStartSlideshow={() => setIsSlideshowOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenBatchProcess={() => setIsBatchProcessOpen(true)}
        onLoadSamples={() => setImages(getDefaultSampleGallery())}
      />

      {/* 3. Main Center Workspace: Canvas + Sidebars */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Viewport Canvas (Ultra-Fast 60 FPS Zoom/Pan Engine) */}
        <div className="flex-1 h-full relative overflow-hidden">
          <CanvasViewer
            currentImage={currentImage}
            filters={filters}
            transform={transform}
            cropRect={cropRect}
            onUpdateCropRect={handleCropChange}
            watermark={watermark}
            isCropActive={isCropActive}
            isCompareActive={isCompareActive}
            isLoupeActive={isLoupeActive}
            zoomScale={zoomScale}
            onZoomChange={setZoomScale}
            panOffset={panOffset}
            onPanChange={setPanOffset}
            onFitToScreen={handleFitToScreen}
          />
        </div>

        {/* Edit Studio Sidebar */}
        {isEditOpen && (
          <EditPanel
            filters={filters}
            onChangeFilters={handleFiltersChange}
            transform={transform}
            onChangeTransform={handleTransformChange}
            cropRect={cropRect}
            onChangeCropRect={handleCropChange}
            watermark={watermark}
            onChangeWatermark={setWatermark}
            onResetAll={handleResetAll}
            onClose={() => setIsEditOpen(false)}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={historyIndex > 0}
            canRedo={historyIndex < history.length - 1}
            imageWidth={currentImage?.width || 1920}
            imageHeight={currentImage?.height || 1080}
            onApplyResize={(newW, newH) => {
              if (currentImage) {
                setImages((prev) =>
                  prev.map((img, idx) =>
                    idx === currentIndex ? { ...img, width: newW, height: newH } : img
                  )
                );
              }
            }}
          />
        )}

        {/* Info & Histogram Sidebar */}
        {isInfoOpen && (
          <InfoSidebar
            currentImage={currentImage}
            onClose={() => setIsInfoOpen(false)}
          />
        )}
      </div>

      {/* 4. Virtualized Thumbnail Filmstrip */}
      <Filmstrip
        images={images}
        currentIndex={currentIndex}
        onSelectImage={(idx) => {
          setCurrentIndex(idx);
          handleResetAll();
        }}
        onRemoveImage={(idx) => {
          const next = images.filter((_, i) => i !== idx);
          setImages(next);
          if (currentIndex >= next.length) {
            setCurrentIndex(Math.max(0, next.length - 1));
          }
        }}
        onAddFiles={handleOpenFiles}
        isVisible={isFilmstripVisible}
        onToggleVisibility={() => setIsFilmstripVisible(!isFilmstripVisible)}
      />

      {/* Drag & Drop Overlay */}
      {isDraggingFileOver && (
        <div className="absolute inset-0 bg-blue-600/40 backdrop-blur-sm z-50 flex flex-col items-center justify-center border-4 border-dashed border-blue-400 pointer-events-none">
          <div className="p-6 rounded-2xl bg-neutral-900/90 shadow-2xl flex flex-col items-center gap-2 text-white">
            <span className="text-3xl">📂</span>
            <span className="font-semibold text-lg">이미지 파일을 여기에 놓으세요</span>
            <span className="text-xs text-neutral-400">JPG, PNG, WebP, GIF, SVG, BMP, ICO 즉시 지원</span>
          </div>
        </div>
      )}

      {/* Modals */}
      {/* 1. Fullscreen Slideshow Modal */}
      {isSlideshowOpen && (
        <SlideshowModal
          images={images}
          startIndex={currentIndex}
          onClose={() => setIsSlideshowOpen(false)}
        />
      )}

      {/* 2. C# WPF .NET 9.0 Solution Code Studio Modal */}
      {isWpfStudioOpen && (
        <WpfStudioModal
          onClose={() => setIsWpfStudioOpen(false)}
        />
      )}

      {/* 3. Export & Format Conversion Modal */}
      {isExportOpen && (
        <ExportModal
          currentImage={currentImage}
          filters={filters}
          transform={transform}
          cropRect={cropRect}
          watermark={watermark}
          onClose={() => setIsExportOpen(false)}
        />
      )}

      {/* 4. Windows Keyboard Shortcuts Modal */}
      {isShortcutsOpen && (
        <ShortcutsModal
          onClose={() => setIsShortcutsOpen(false)}
        />
      )}

      {/* 5. Batch Process Modal */}
      {isBatchProcessOpen && (
        <BatchProcessModal
          images={images}
          currentIndex={currentIndex}
          currentFilters={filters}
          currentTransform={transform}
          currentCropRect={cropRect}
          currentWatermark={watermark}
          onApplyBatchToImages={(updated) => {
            setImages(updated);
          }}
          onClose={() => setIsBatchProcessOpen(false)}
        />
      )}

      {/* 6. PWA / Desktop Install Modal */}
      {isInstallModalOpen && (
        <InstallModal
          onClose={() => setIsInstallModalOpen(false)}
          onTriggerPwaInstall={handleTriggerPwaInstall}
          canInstallPwa={!!deferredPrompt}
          onOpenWpfStudio={() => {
            setIsInstallModalOpen(false);
            setIsWpfStudioOpen(true);
          }}
        />
      )}

      {/* 7. About (도토리 뷰어 정보 & 사이트 링크 & 빌드 버전) Modal */}
      {isAboutOpen && (
        <AboutModal
          onClose={() => setIsAboutOpen(false)}
        />
      )}
    </div>
  );
}

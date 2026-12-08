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
  WatermarkSettings,
  FolderItem
} from './types/image';
import { getDefaultSampleGallery } from './utils/proceduralImages';
import { extractExifFromFile } from './utils/exifParser';
import { SortCriteria, ViewMode } from './components/DotoriMenuButton';
import { Toolbar } from './components/Toolbar';
import { CanvasViewer } from './components/CanvasViewer';
import { ThumbnailGridView } from './components/ThumbnailGridView';
import { Filmstrip } from './components/Filmstrip';
import { EditPanel } from './components/EditPanel';
import { InfoSidebar } from './components/InfoSidebar';
import { SlideshowModal } from './components/SlideshowModal';
import { WpfStudioModal } from './components/WpfStudioModal';
import { ExportModal } from './components/ExportModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { BatchProcessModal } from './components/BatchProcessModal';
import { HistogramHud } from './components/HistogramHud';
import { InstallModal } from './components/InstallModal';
import { AboutModal } from './components/AboutModal';
import {
  ShortcutMap,
  loadShortcuts,
  saveShortcuts,
  matchesShortcut,
} from './utils/shortcuts';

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
  const [currentFolderPath, setCurrentFolderPath] = useState<string | null>(null);
  const [parentFolderPath, setParentFolderPath] = useState<string | null>(null);
  const [subFolders, setSubFolders] = useState<FolderItem[]>([]);
  const [folderHistory, setFolderHistory] = useState<string[]>([]);
  const [folderHistoryIndex, setFolderHistoryIndex] = useState<number>(-1);
  const folderHistoryRef = useRef<string[]>([]);
  const folderHistoryIndexRef = useRef<number>(-1);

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
  const [isCustomZoom, setIsCustomZoom] = useState(false);
  const isCustomZoomRef = useRef(false);
  const updateIsCustomZoom = useCallback((custom: boolean) => {
    isCustomZoomRef.current = custom;
    setIsCustomZoom(custom);
  }, []);

  // Toggles & Modal States
  const [theme, setThemeState] = useState<'dotori' | 'fresh-white'>(() => {
    return localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
  });
  const setTheme = (next: 'dotori' | 'fresh-white') => {
    localStorage.setItem('dotori_theme_user', next);
    localStorage.setItem('dotori_theme', next);
    setThemeState(next);
  };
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
  const [isFsFilmstripOpen, setIsFsFilmstripOpen] = useState(false);
  const [isThumbnailGrid, setIsThumbnailGrid] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isHistogramOpen, setIsHistogramOpen] = useState(false);
  const [isCropActive, setIsCropActive] = useState(false);
  const [isCompareActive, setIsCompareActive] = useState(false);
  const [isLoupeActive, setIsLoupeActive] = useState(false);
  const [isFilmstripVisible, setIsFilmstripVisible] = useState(true);
  const [shortcuts, setShortcuts] = useState<ShortcutMap>(() => loadShortcuts());
  const [batchSelectedIds, setBatchSelectedIds] = useState<string[] | undefined>(undefined);

  // Modals
  const [isSlideshowOpen, setIsSlideshowOpen] = useState(false);
  const [isWpfStudioOpen, setIsWpfStudioOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [customExportFolder, setCustomExportFolder] = useState<string>(() => {
    try {
      return localStorage.getItem('dotori_div_export_folder') || '';
    } catch {
      return '';
    }
  });
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isBatchProcessOpen, setIsBatchProcessOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>('name-asc');
  const [viewMode, setViewMode] = useState<ViewMode>('fit');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const folderLoadTokenRef = useRef<number>(0);
  const preFsStateRef = useRef<{ filmstrip: boolean; edit: boolean; info: boolean; grid: boolean } | null>(null);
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
  const getViewportSize = useCallback(() => {
    if (viewportRef.current && viewportRef.current.clientWidth > 0 && viewportRef.current.clientHeight > 0) {
      return {
        viewportW: viewportRef.current.clientWidth,
        viewportH: viewportRef.current.clientHeight,
      };
    }
    if (isFullscreen) {
      return {
        viewportW: Math.max(100, window.innerWidth),
        viewportH: Math.max(100, window.innerHeight),
      };
    }
    const viewportW = Math.max(100, window.innerWidth - (isEditOpen ? 320 : 0) - (isInfoOpen ? 320 : 0));
    const filmstripH = !isThumbnailGrid ? (isFilmstripVisible ? 96 : 24) : 0;
    const viewportH = Math.max(100, window.innerHeight - 44 - filmstripH);
    return { viewportW, viewportH };
  }, [isFullscreen, isEditOpen, isInfoOpen, isFilmstripVisible, isThumbnailGrid]);

  const handleFitToScreen = useCallback(() => {
    updateIsCustomZoom(false);
    setPanOffset({ x: 0, y: 0 });
    if (!currentImage) return;
    const { viewportW, viewportH } = getViewportSize();

    const isRotated90 = transform.rotation === 90 || transform.rotation === 270;
    const imgW = isRotated90 ? currentImage.height : currentImage.width;
    const imgH = isRotated90 ? currentImage.width : currentImage.height;
    if (!imgW || !imgH) {
      return;
    }

    const scaleX = (viewportW * (isFullscreen ? 1.0 : 0.9)) / imgW;
    const scaleY = (viewportH * (isFullscreen ? 1.0 : 0.88)) / imgH;
    const fitScale = Math.min(1.0, scaleX, scaleY);

    const finalZoom = Math.max(0.01, fitScale);
    setZoomScale(finalZoom);
  }, [currentImage, isFullscreen, transform.rotation, getViewportSize, updateIsCustomZoom]);

  const handleOriginalSize = useCallback(() => {
    updateIsCustomZoom(true);
    setZoomScale(1.0);
    setPanOffset({ x: 0, y: 0 });
  }, [updateIsCustomZoom]);

  const handleZoomByFactor = useCallback(
    (factor: number) => {
      const newZoom = Math.min(32, Math.max(0.01, zoomScale * factor));
      if (newZoom === zoomScale) return;
      updateIsCustomZoom(true);
      const ratio = newZoom / zoomScale;
      setZoomScale(newZoom);
      setPanOffset((prev) => ({
        x: prev.x * ratio,
        y: prev.y * ratio,
      }));
    },
    [zoomScale, updateIsCustomZoom]
  );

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
      handleOriginalSize();
    } else if (mode === 'compare') {
      setIsCompareActive(true);
    }
  };

  // Navigation handlers
  const handleNext = useCallback(() => {
    if (images.length === 0) return;
    setPanOffset({ x: 0, y: 0 });
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrevious = useCallback(() => {
    if (images.length === 0) return;
    setPanOffset({ x: 0, y: 0 });
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const loadImageDimensions = (src: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      const img = new Image();
      if (src.startsWith('http')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => resolve({ width: img.naturalWidth || img.width || 0, height: img.naturalHeight || img.height || 0 });
      img.onerror = () => resolve({ width: 0, height: 0 });
      img.src = src;
    });
  };

  // Replace current gallery with all images from native Windows folder (DotoriHost)
  const applyNativeFolderPayload = useCallback(async (res: any, historyMode: 'push' | 'none' = 'push') => {
    if (!res || res.cancelled || res.error || !Array.isArray(res.files)) {
      return;
    }

    const token = ++folderLoadTokenRef.current;
    const baseStamp = Date.now();
    const folderDir = res.folderPath || null;
    setCurrentFolderPath(folderDir);
    setParentFolderPath(res.parentPath || null);
    if (Array.isArray(res.subFolders)) {
      setSubFolders(res.subFolders);
    } else {
      setSubFolders([]);
    }

    if (folderDir && historyMode === 'push') {
      const curIdx = folderHistoryIndexRef.current;
      const curHist = folderHistoryRef.current;
      if (curIdx < 0 || curHist[curIdx] !== folderDir) {
        const nextHist = [...curHist.slice(0, curIdx + 1), folderDir];
        const nextIdx = nextHist.length - 1;
        folderHistoryRef.current = nextHist;
        folderHistoryIndexRef.current = nextIdx;
        setFolderHistory(nextHist);
        setFolderHistoryIndex(nextIdx);
      }
    }

    updateIsCustomZoom(false);
    setPanOffset({ x: 0, y: 0 });

    if (res.files.length === 0) {
      setImages([]);
      setCurrentIndex(0);
      setIsThumbnailGrid(true);
      handleResetAll();
      return;
    }

    const folderItems: ImageItem[] = res.files.map((f: any, idx: number) => ({
      id: `local_${baseStamp}_${idx}`,
      name: f.name,
      src: f.url,
      originalSrc: f.url,
      width: 0,
      height: 0,
      sizeBytes: Number(f.sizeBytes) || 0,
      format: (f.format || 'JPEG') as ImageItem['format'],
      lastModified: Number(f.lastModified) || Date.now(),
      folderPath: folderDir,
    }));

    const targetIdx = Math.min(Math.max(0, Number(res.selectedIndex) || 0), folderItems.length - 1);

    setImages(folderItems);
    setCurrentIndex(targetIdx);
    handleResetAll();

    // Non-blocking EXIF hydration for the selected image only
    const selectedItem = folderItems[targetIdx];
    fetch(selectedItem.src)
      .then((resp) => resp.blob())
      .then((blob) => {
        const fileObj = new File([blob], selectedItem.name, { lastModified: selectedItem.lastModified });
        return extractExifFromFile(fileObj);
      })
      .then((exif) => {
        if (exif && folderLoadTokenRef.current === token) {
          setImages((prev) =>
            prev.map((item) => (item.id === selectedItem.id ? { ...item, exif } : item))
          );
        }
      })
      .catch(() => {
        // ignore optional EXIF fetch errors
      });
  }, []);

  const navigateToFolder = useCallback(async (dirPath: string, historyMode: 'push' | 'none' = 'push') => {
    const native = (window as any).dotoriNative;
    if (native?.openImagePathWithFolder) {
      if (historyMode === 'push' && folderHistoryRef.current.length === 0 && currentFolderPath === null) {
        folderHistoryRef.current = ['__SAMPLES__'];
        folderHistoryIndexRef.current = 0;
        setFolderHistory(['__SAMPLES__']);
        setFolderHistoryIndex(0);
      }
      const res = await native.openImagePathWithFolder(dirPath);
      await applyNativeFolderPayload(res, historyMode);
    }
  }, [applyNativeFolderPayload, currentFolderPath]);

  const restoreSampleGalleryView = useCallback(() => {
    folderLoadTokenRef.current++;
    setCurrentFolderPath(null);
    setParentFolderPath(null);
    setSubFolders([]);
    updateIsCustomZoom(false);
    setPanOffset({ x: 0, y: 0 });
    setImages(getDefaultSampleGallery());
    setCurrentIndex(0);
    handleResetAll();
  }, [updateIsCustomZoom]);

  const handleFolderBack = useCallback(async () => {
    const idx = folderHistoryIndexRef.current;
    if (idx <= 0) return;
    const nextIdx = idx - 1;
    const targetPath = folderHistoryRef.current[nextIdx];
    folderHistoryIndexRef.current = nextIdx;
    setFolderHistoryIndex(nextIdx);
    if (targetPath === '__SAMPLES__') {
      restoreSampleGalleryView();
      setIsThumbnailGrid(true);
    } else {
      await navigateToFolder(targetPath, 'none');
      setIsThumbnailGrid(true);
    }
  }, [navigateToFolder, restoreSampleGalleryView]);

  const handleFolderForward = useCallback(async () => {
    const idx = folderHistoryIndexRef.current;
    const hist = folderHistoryRef.current;
    if (idx < 0 || idx >= hist.length - 1) return;
    const nextIdx = idx + 1;
    const targetPath = hist[nextIdx];
    folderHistoryIndexRef.current = nextIdx;
    setFolderHistoryIndex(nextIdx);
    if (targetPath === '__SAMPLES__') {
      restoreSampleGalleryView();
      setIsThumbnailGrid(true);
    } else {
      await navigateToFolder(targetPath, 'none');
      setIsThumbnailGrid(true);
    }
  }, [navigateToFolder, restoreSampleGalleryView]);

  const handleFolderUp = useCallback(async () => {
    if (currentFolderPath === '__DRIVES__') return;
    const hasNativeFs = typeof window !== 'undefined' && Boolean((window as any).dotoriNative?.openImagePathWithFolder);
    const target = parentFolderPath || (hasNativeFs ? '__DRIVES__' : null);
    if (target) {
      await navigateToFolder(target, 'push');
    }
  }, [currentFolderPath, parentFolderPath, navigateToFolder]);

  const triggerOpenFileDialog = useCallback(async () => {
    const native = (window as any).dotoriNative;
    if (native?.openImageWithFolder) {
      const res = await native.openImageWithFolder();
      await applyNativeFolderPayload(res);
      return;
    }
    fileInputRef.current?.click();
  }, [applyNativeFolderPayload]);

  const triggerOpenFolderDialog = useCallback(async () => {
    const native = (window as any).dotoriNative;
    if (native?.openImageFolder) {
      const res = await native.openImageFolder();
      await applyNativeFolderPayload(res);
    }
  }, [applyNativeFolderPayload]);

  // Open initial file passed via Windows context menu / CLI args
  useEffect(() => {
    const openFromPath = async (filePath?: string) => {
      if (!filePath) return;
      const native = (window as any).dotoriNative;
      if (native?.openImagePathWithFolder) {
        const res = await native.openImagePathWithFolder(filePath);
        await applyNativeFolderPayload(res);
      }
    };

    const initialPath = (window as any).__INITIAL_FILE_PATH__;
    if (initialPath) {
      openFromPath(initialPath);
    }

    const unsub = (window as any).electronAPI?.onCliAction?.((action: any) => {
      const target = action?.targets?.[0];
      if (target) openFromPath(target);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [applyNativeFolderPayload]);

  // Open files handler (replace current folder/list by default, or append when adding to filmstrip)
  const handleOpenFiles = async (fileList: FileList | null, mode: 'replace' | 'append' = 'replace') => {
    if (!fileList || fileList.length === 0) return;

    const token = ++folderLoadTokenRef.current;
    const files = Array.from(fileList).filter(
      (file) => file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|svg|bmp|ico|avif)$/i.test(file.name)
    );
    if (files.length === 0) return;

    const loaded = await Promise.all(
      files.map(
        (file, idx) =>
          new Promise<ImageItem | null>(async (resolve) => {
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
                  ? ((extension === 'JPG' ? 'JPEG' : extension) as ImageItem['format'])
                  : 'JPEG';

                resolve({
                  id: `local_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 6)}`,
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
              };
              img.onerror = () => resolve(null);
              img.src = src;
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    );

    if (folderLoadTokenRef.current !== token) return;
    const newItems = loaded.filter((item): item is ImageItem => item !== null);
    if (newItems.length === 0) return;

    if (mode === 'append') {
      updateIsCustomZoom(false);
      setPanOffset({ x: 0, y: 0 });
      setImages((prev) => {
        const nextIdx = prev.length;
        setCurrentIndex(nextIdx);
        return [...prev, ...newItems];
      });
      handleResetAll();
    } else {
      updateIsCustomZoom(false);
      setPanOffset({ x: 0, y: 0 });
      setImages(newItems);
      setCurrentIndex(0);
      handleResetAll();
    }
  };

  const fitToScreenRef = useRef(handleFitToScreen);
  fitToScreenRef.current = handleFitToScreen;

  useEffect(() => {
    const refit = () => {
      if (!isCustomZoomRef.current) {
        fitToScreenRef.current();
      }
    };
    const raf = requestAnimationFrame(() => requestAnimationFrame(refit));
    const timer = window.setTimeout(refit, 90);
    window.addEventListener('resize', refit);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', refit);
    };
  }, [isFullscreen]);

  const setFullscreenState = useCallback(
    (next: boolean) => {
      const native = (window as any).dotoriNative;
      if (next) {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        if (!isFullscreen) {
          preFsStateRef.current = {
            filmstrip: isFilmstripVisible,
            edit: isEditOpen,
            info: isInfoOpen,
            grid: isThumbnailGrid,
          };
        }
        setIsFsFilmstripOpen(false);
        setIsEditOpen(false);
        setIsInfoOpen(false);
        setIsThumbnailGrid(false);

        if (native?.setFullscreen) {
          native.setFullscreen(true);
        } else if (native?.toggleFullscreen && !isFullscreen) {
          native.toggleFullscreen();
        } else if (native?.maximizeWindow && !isFullscreen) {
          native.maximizeWindow();
        } else if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
        setIsFullscreen(true);
      } else {
        setIsFsFilmstripOpen(false);
        if (preFsStateRef.current) {
          setIsFilmstripVisible(preFsStateRef.current.filmstrip);
          setIsEditOpen(preFsStateRef.current.edit);
          setIsInfoOpen(preFsStateRef.current.info);
          setIsThumbnailGrid(preFsStateRef.current.grid);
          preFsStateRef.current = null;
        }
        if (native?.setFullscreen) {
          native.setFullscreen(false);
        } else if (native?.toggleFullscreen && isFullscreen) {
          native.toggleFullscreen();
        } else if (native?.maximizeWindow && isFullscreen) {
          native.maximizeWindow();
        } else if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        setIsFullscreen(false);
      }
    },
    [isFullscreen, isFilmstripVisible, isEditOpen, isInfoOpen, isThumbnailGrid]
  );

  const toggleFullscreen = useCallback(() => {
    setFullscreenState(!isFullscreen);
  }, [isFullscreen, setFullscreenState]);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isShortcutsOpen) return;

      // Ignore if user is typing in an input box
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const hasOpenModal =
        isSlideshowOpen ||
        isWpfStudioOpen ||
        isExportOpen ||
        isBatchProcessOpen ||
        isInstallModalOpen ||
        isAboutOpen;

      if (e.key === 'Escape') {
        if (hasOpenModal) {
          setIsSlideshowOpen(false);
          setIsWpfStudioOpen(false);
          setIsExportOpen(false);
          setIsBatchProcessOpen(false);
          setIsInstallModalOpen(false);
          setIsAboutOpen(false);
          return;
        }
        if (isCropActive) {
          e.preventDefault();
          setIsCropActive(false);
          return;
        }
        if (isFullscreen) {
          e.preventDefault();
          setFullscreenState(false);
          return;
        }
        // ESC toggles between image view and thumbnail view
        e.preventDefault();
        setIsThumbnailGrid((prev) => !prev);
        return;
      }

      if (e.key === 'Enter') {
        // Enter in single view maximizes / fullscreens app window
        if (!hasOpenModal && !isThumbnailGrid) {
          e.preventDefault();
          toggleFullscreen();
          return;
        }
      }

      if (hasOpenModal) return;

      if (matchesShortcut(e, shortcuts.fullscreen)) {
        e.preventDefault();
        toggleFullscreen();
      } else if (matchesShortcut(e, shortcuts.thumbnailGrid)) {
        e.preventDefault();
        setIsThumbnailGrid((prev) => !prev);
      } else if (matchesShortcut(e, shortcuts.nextImage)) {
        e.preventDefault();
        handleNext();
      } else if (matchesShortcut(e, shortcuts.prevImage)) {
        e.preventDefault();
        handlePrevious();
      } else if (matchesShortcut(e, shortcuts.fitToScreen)) {
        e.preventDefault();
        handleFitToScreen();
      } else if (matchesShortcut(e, shortcuts.originalSize)) {
        e.preventDefault();
        handleOriginalSize();
      } else if (matchesShortcut(e, shortcuts.zoomIn)) {
        e.preventDefault();
        handleZoomByFactor(1.25);
      } else if (matchesShortcut(e, shortcuts.zoomOut)) {
        e.preventDefault();
        handleZoomByFactor(0.8);
      } else if (matchesShortcut(e, shortcuts.slideshow)) {
        e.preventDefault();
        setIsSlideshowOpen((prev) => !prev);
      } else if (matchesShortcut(e, shortcuts.rotateCw)) {
        e.preventDefault();
        handleTransformChange({ ...transform, rotation: (transform.rotation + 90) % 360 });
      } else if (matchesShortcut(e, shortcuts.rotateCcw)) {
        e.preventDefault();
        handleTransformChange({ ...transform, rotation: (transform.rotation + 270) % 360 });
      } else if (matchesShortcut(e, shortcuts.flipH)) {
        e.preventDefault();
        handleTransformChange({ ...transform, flipH: !transform.flipH });
      } else if (matchesShortcut(e, shortcuts.flipV)) {
        e.preventDefault();
        handleTransformChange({ ...transform, flipV: !transform.flipV });
      } else if (matchesShortcut(e, shortcuts.toggleFilmstrip)) {
        e.preventDefault();
        if (isFullscreen) {
          setIsFsFilmstripOpen((prev) => !prev);
        } else {
          setIsFilmstripVisible((prev) => !prev);
        }
      } else if (matchesShortcut(e, shortcuts.toggleEdit)) {
        e.preventDefault();
        setIsEditOpen((prev) => !prev);
      } else if (matchesShortcut(e, shortcuts.toggleCrop)) {
        e.preventDefault();
        setIsCropActive((prev) => !prev);
      } else if (matchesShortcut(e, shortcuts.toggleLoupe)) {
        e.preventDefault();
        setIsLoupeActive((prev) => !prev);
      } else if (matchesShortcut(e, shortcuts.toggleInfo)) {
        e.preventDefault();
        setIsInfoOpen((prev) => !prev);
      } else if (matchesShortcut(e, shortcuts.openBatch)) {
        e.preventDefault();
        setBatchSelectedIds(undefined);
        setIsBatchProcessOpen((prev) => !prev);
      } else if (matchesShortcut(e, shortcuts.openFile)) {
        e.preventDefault();
        triggerOpenFileDialog();
      } else if (matchesShortcut(e, shortcuts.saveAs)) {
        e.preventDefault();
        setIsExportOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        handleRedo();
      } else if (e.code === 'Numpad3' || e.key === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'Numpad9' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleNext,
    handlePrevious,
    handleFitToScreen,
    handleOriginalSize,
    handleZoomByFactor,
    setFullscreenState,
    toggleFullscreen,
    triggerOpenFileDialog,
    historyIndex,
    shortcuts,
    isShortcutsOpen,
    isFullscreen,
    isThumbnailGrid,
    isSlideshowOpen,
    isWpfStudioOpen,
    isExportOpen,
    isBatchProcessOpen,
    isInstallModalOpen,
    isAboutOpen,
    transform,
    isCropActive,
    cropRect,
  ]);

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

  const isLight = theme === 'fresh-white' || !isDarkMode;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-screen h-screen flex flex-col overflow-hidden ${
        isFullscreen
          ? 'dark bg-black text-neutral-100'
          : !isLight
            ? 'dark bg-neutral-950 text-neutral-100'
            : 'light theme-fresh-white bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Hidden file input fallback for web browsers */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          handleOpenFiles(e.target.files, 'replace');
          e.target.value = '';
        }}
        multiple
        accept="image/*,.heic,.avif"
        className="hidden"
      />

      {/* Unified Single-Row Command Toolbar with Left Hamburger Menu (hidden in Fullscreen) */}
      {!isFullscreen && (
        <Toolbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onToggleFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
        onOpenFileClick={triggerOpenFileDialog}
        onOpenFolderClick={
          typeof window !== 'undefined' && (window as any).dotoriNative?.openImageFolder
            ? triggerOpenFolderDialog
            : undefined
        }
        canGoBackFolder={folderHistoryIndex > 0}
        canGoForwardFolder={folderHistoryIndex >= 0 && folderHistoryIndex < folderHistory.length - 1}
        canGoUpFolder={
          currentFolderPath !== '__DRIVES__' &&
          Boolean(
            parentFolderPath ||
              (typeof window !== 'undefined' && (window as any).dotoriNative?.openImagePathWithFolder)
          )
        }
        upFolderTitle={
          currentFolderPath === '__DRIVES__'
            ? '최상위 (내 PC)'
            : parentFolderPath === '__DRIVES__' || !parentFolderPath
              ? '내 PC (드라이브 목록)로 이동'
              : `상위 폴더로 이동 (${parentFolderPath})`
        }
        onFolderBack={handleFolderBack}
        onFolderForward={handleFolderForward}
        onFolderUp={handleFolderUp}
        menuProps={{
          theme,
          onSelectTheme: setTheme,
          onOpenFiles: triggerOpenFileDialog,
          onSaveAs: () => setIsExportOpen(true),
          onOpenBatchProcess: () => setIsBatchProcessOpen(true),
          onRotateCw: () => handleTransformChange({ ...transform, rotation: (transform.rotation + 90) % 360 }),
          onRotateCcw: () => handleTransformChange({ ...transform, rotation: (transform.rotation + 270) % 360 }),
          onFlipH: () => handleTransformChange({ ...transform, flipH: !transform.flipH }),
          onFlipV: () => handleTransformChange({ ...transform, flipV: !transform.flipV }),
          onToggleCrop: () => {
            setIsCropActive((prev) => !prev);
          },
          onToggleEdit: () => setIsEditOpen(!isEditOpen),
          onOpenAbout: () => setIsAboutOpen(true),
          onOpenSettings: () => setIsShortcutsOpen(true),
          currentSort: sortCriteria,
          onSetSort: handleSortChange,
          viewMode,
          onSetViewMode: handleViewModeChange,
          isFilmstripVisible,
          onToggleFilmstrip: () => setIsFilmstripVisible(!isFilmstripVisible),
          isThumbnailGrid,
          onToggleThumbnailGrid: () => setIsThumbnailGrid((prev) => !prev),
          isHistogramOpen,
          onToggleHistogram: () => setIsHistogramOpen(!isHistogramOpen),
          isInfoOpen,
          onToggleInfo: () => setIsInfoOpen(!isInfoOpen),
        }}
        currentIndex={currentIndex}
        totalImages={images.length}
        zoomPercent={zoomScale * 100}
        onOpenFiles={handleOpenFiles}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onZoomIn={() => handleZoomByFactor(1.25)}
        onZoomOut={() => handleZoomByFactor(0.8)}
        onResetZoom={handleOriginalSize}
        onFitToScreen={handleFitToScreen}
        onRotateLeft={() => handleTransformChange({ ...transform, rotation: (transform.rotation + 270) % 360 })}
        onRotateRight={() => handleTransformChange({ ...transform, rotation: (transform.rotation + 90) % 360 })}
        onFlipHorizontal={() => handleTransformChange({ ...transform, flipH: !transform.flipH })}
        onFlipVertical={() => handleTransformChange({ ...transform, flipV: !transform.flipV })}
        isCropActive={isCropActive}
        onToggleCrop={() => {
          setIsCropActive((prev) => !prev);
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
        onLoadSamples={() => {
          const curIdx = folderHistoryIndexRef.current;
          const curHist = folderHistoryRef.current;
          if (curIdx < 0 || curHist[curIdx] !== '__SAMPLES__') {
            const nextHist = [...curHist.slice(0, curIdx + 1), '__SAMPLES__'];
            const nextIdx = nextHist.length - 1;
            folderHistoryRef.current = nextHist;
            folderHistoryIndexRef.current = nextIdx;
            setFolderHistory(nextHist);
            setFolderHistoryIndex(nextIdx);
          }
          restoreSampleGalleryView();
        }}
        />
      )}

      {/* 3. Main Center Workspace: Canvas or Full-Screen Thumbnail Grid + Sidebars */}
      <div className="flex-1 flex overflow-hidden relative">
        <div className={isThumbnailGrid ? 'flex-1 h-full flex overflow-hidden' : 'hidden'}>
          <ThumbnailGridView
            isActiveView={isThumbnailGrid}
            images={images}
            currentIndex={currentIndex}
            theme={theme}
            currentFolderPath={currentFolderPath}
            parentFolderPath={parentFolderPath}
            subFolders={subFolders}
            canGoBack={folderHistoryIndex > 0}
            canGoForward={folderHistoryIndex >= 0 && folderHistoryIndex < folderHistory.length - 1}
            onFolderBack={handleFolderBack}
            onFolderForward={handleFolderForward}
            onNavigateFolder={(p) => navigateToFolder(p, 'push')}
            onSelectIndex={(idx) => {
              setPanOffset({ x: 0, y: 0 });
              setCurrentIndex(idx);
              handleResetAll();
            }}
            onOpenSingleView={(idx) => {
              setPanOffset({ x: 0, y: 0 });
              setCurrentIndex(idx);
              handleResetAll();
              setIsThumbnailGrid(false);
            }}
            onRemoveImage={(idx) => {
              const next = images.filter((_, i) => i !== idx);
              setImages(next);
              if (currentIndex >= next.length) {
                setCurrentIndex(Math.max(0, next.length - 1));
              }
            }}
            onDeleteImages={async (ids) => {
              const idSet = new Set(ids);
              const targets = images.filter((img) => idSet.has(img.id));
              const native = (window as any).dotoriNative;
              const diskPaths = targets
                .filter((img) => img.folderPath)
                .map((img) => `${img.folderPath}\\${img.name}`);
              if (diskPaths.length > 0 && native?.deleteFiles) {
                await native.deleteFiles(diskPaths);
              }
              const next = images.filter((img) => !idSet.has(img.id));
              setImages(next);
              if (currentIndex >= next.length) {
                setCurrentIndex(Math.max(0, next.length - 1));
              }
            }}
            onOpenFiles={triggerOpenFileDialog}
            onOpenBatchWithSelection={(selectedIds) => {
              setBatchSelectedIds(selectedIds);
              setIsBatchProcessOpen(true);
            }}
          />
        </div>
        {!isThumbnailGrid && (
          <div ref={viewportRef} className="flex-1 h-full relative overflow-hidden">
            <CanvasViewer
              currentImage={currentImage}
              preloadSrcs={
                images.length > 1
                  ? [
                      images[(currentIndex + 1) % images.length]?.src,
                      images[(currentIndex - 1 + images.length) % images.length]?.src,
                      images.length > 2 ? images[(currentIndex + 2) % images.length]?.src : undefined,
                    ].filter((s): s is string => Boolean(s))
                  : []
              }
              filters={filters}
              transform={transform}
              cropRect={cropRect}
              onUpdateCropRect={handleCropChange}
              onCommitCrop={(rect) => {
                handleCropChange(rect);
                setIsCropActive(false);
                setIsExportOpen(true);
              }}
              onCloseCrop={() => setIsCropActive(false)}
              watermark={watermark}
              isCropActive={isCropActive}
              isCompareActive={isCompareActive}
              isLoupeActive={isLoupeActive}
              isFullscreen={isFullscreen}
              zoomScale={zoomScale}
              onZoomChange={setZoomScale}
              isCustomZoom={isCustomZoom}
              onCustomZoomChange={updateIsCustomZoom}
              panOffset={panOffset}
              onPanChange={setPanOffset}
              onFitToScreen={handleFitToScreen}
              onToggleFullscreen={toggleFullscreen}
              onPrevImage={handlePrevious}
              onNextImage={handleNext}
              onDimensionsResolved={(id, width, height) => {
                setImages((prev) =>
                  prev.map((img) =>
                    img.id === id && (img.width === 0 || img.height === 0) ? { ...img, width, height } : img
                  )
                );
              }}
            />
          </div>
        )}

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

        {/* Live Floating RGB Histogram HUD (Toolbar BarChart2 / H) */}
        {isHistogramOpen && !isThumbnailGrid && (
          <HistogramHud
            currentImage={currentImage}
            filters={filters}
            transform={transform}
            cropRect={cropRect}
            theme={theme}
            onClose={() => setIsHistogramOpen(false)}
          />
        )}
      </div>

      {/* 4. Virtualized Thumbnail Filmstrip (hidden in Fullscreen by default and in Thumbnail Grid mode) */}
      {(!isFullscreen || isFsFilmstripOpen) && !isThumbnailGrid && (
        <Filmstrip
          images={images}
          currentIndex={currentIndex}
          onSelectImage={(idx) => {
            setPanOffset({ x: 0, y: 0 });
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
          onAddFiles={(fl) => handleOpenFiles(fl, 'append')}
          isVisible={isFullscreen ? true : isFilmstripVisible}
          onToggleVisibility={() => {
            if (isFullscreen) {
              setIsFsFilmstripOpen(false);
            } else {
              setIsFilmstripVisible(!isFilmstripVisible);
            }
          }}
        />
      )}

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
          currentFolderPath={currentFolderPath}
          existingNames={images.map((im) => im.name)}
          savedFolder={customExportFolder}
          onSavedFolderChange={(folder) => {
            setCustomExportFolder(folder);
            try {
              if (folder) localStorage.setItem('dotori_div_export_folder', folder);
              else localStorage.removeItem('dotori_div_export_folder');
            } catch {}
          }}
          filters={filters}
          transform={transform}
          cropRect={cropRect}
          watermark={watermark}
          onExportSaved={async (saved) => {
            const native = (window as any).dotoriNative;
            const norm = (p?: string | null) => (p || '').replace(/[\\/]+$/, '').toLowerCase();
            if (
              currentFolderPath &&
              saved.filePath &&
              norm(saved.directory) === norm(currentFolderPath) &&
              native?.openImagePathWithFolder
            ) {
              const res = await native.openImagePathWithFolder(saved.filePath);
              await applyNativeFolderPayload(res, 'none');
              return;
            }
            const existingLower = new Set(images.map((im) => im.name.toLowerCase()));
            let uniqueName = saved.name;
            if (existingLower.has(uniqueName.toLowerCase())) {
              const dot = uniqueName.lastIndexOf('.');
              const stem = dot >= 0 ? uniqueName.slice(0, dot) : uniqueName;
              const ext = dot >= 0 ? uniqueName.slice(dot) : '';
              const editStem = stem.replace(/_edit(?:\(\d+\))?$/i, '') + '_edit';
              let n = 1;
              while (existingLower.has(`${editStem}(${n})${ext}`.toLowerCase())) {
                n++;
              }
              uniqueName = `${editStem}(${n})${ext}`;
            }
            const newItem: ImageItem = {
              id: `saved_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              name: uniqueName,
              src: saved.dataUrl,
              originalSrc: saved.dataUrl,
              width: saved.width,
              height: saved.height,
              sizeBytes: saved.sizeBytes,
              format: saved.format,
              lastModified: Date.now(),
              folderPath: saved.directory || currentFolderPath || undefined,
            };
            const insertAt = Math.min(images.length, currentIndex + 1);
            const updated = [...images.slice(0, insertAt), newItem, ...images.slice(insertAt)];
            setImages(updated);
            setCurrentIndex(insertAt);
            handleResetAll();
          }}
          onClose={() => setIsExportOpen(false)}
        />
      )}

      {/* 4. Windows Keyboard Shortcuts Modal */}
      {isShortcutsOpen && (
        <ShortcutsModal
          shortcuts={shortcuts}
          onUpdateShortcuts={(updated) => {
            setShortcuts(updated);
            saveShortcuts(updated);
          }}
          theme={theme}
          onClose={() => setIsShortcutsOpen(false)}
        />
      )}

      {/* 5. Batch Process Modal */}
      {isBatchProcessOpen && (
        <BatchProcessModal
          images={images}
          currentFilters={filters}
          currentTransform={transform}
          currentCropRect={cropRect}
          currentWatermark={watermark}
          initialSelectedIds={batchSelectedIds}
          theme={theme}
          onApplyBatchToImages={(updated) => {
            setImages(updated);
          }}
          onClose={() => {
            setIsBatchProcessOpen(false);
            setBatchSelectedIds(undefined);
          }}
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

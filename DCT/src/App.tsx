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

import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Camera,
  Crop,
  AppWindow,
  Clipboard,
  FolderOpen,
  Copy,
  Download,
  Printer,
  FileText,
  Clock,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Monitor,
  Check,
} from 'lucide-react';

import {
  Language,
  ToolType,
  EditorShape,
  ImageAdjustment,
  TransformState,
  HistoryItem,
  CaptureDelay,
} from './types';
import { translations } from './i18n/translations';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { FilterPanel } from './components/FilterPanel';
import { InteractiveCanvas, InteractiveCanvasHandle } from './components/InteractiveCanvas';
import { SnippingOverlay } from './components/SnippingOverlay';
import { HistoryGallery } from './components/HistoryGallery';
import { LegalNoticeModal } from './components/LegalNoticeModal';
import { AboutModal } from './components/AboutModal';

import {
  captureDisplayMedia,
  captureRegionNative,
  loadImageFromFile,
  readImageFromClipboard,
} from './utils/captureEngine';
import {
  copyCanvasToClipboard,
  copyDataUrlToClipboard,
  downloadCanvasImage,
  exportCanvasToPdf,
  printCanvasImage,
} from './utils/exportUtils';

export const App: React.FC = () => {
  // Dotori Global Theme State (도토리 테마 vs Fresh white)
  type DotoriTheme = 'dotori' | 'fresh-white';
  const [theme, setTheme] = useState<DotoriTheme>(() => {
    const saved = localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
    return saved === 'dotori' ? 'dotori' : 'fresh-white';
  });

  const handleSelectTheme = (newTheme: DotoriTheme) => {
    setTheme(newTheme);
    localStorage.setItem('dotori_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    if (newTheme === 'fresh-white') {
      document.body.classList.add('theme-fresh-white');
    } else {
      document.body.classList.remove('theme-fresh-white');
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'fresh-white') {
      document.body.classList.add('theme-fresh-white');
    } else {
      document.body.classList.remove('theme-fresh-white');
    }
  }, [theme]);

  // 1. Language & First-launch Legal Policy State
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('dotori_lang');
    return (saved as Language) || 'ko';
  });

  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean>(() => {
    return localStorage.getItem('dotori_terms_agreed') !== 'true';
  });
  const [showLegalModal, setShowLegalModal] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);
  const [showGallery, setShowGallery] = useState<boolean>(false);

  // 2. View Mode & Frame Simulation
  const [isMobileView, setIsMobileView] = useState<boolean>(false);

  // 3. Capture & Countdown Settings
  const [delayTimer, setDelayTimer] = useState<CaptureDelay>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [autoCopy, setAutoCopy] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 4. Active Image and Shapes
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageWidth, setImageWidth] = useState<number>(0);
  const [imageHeight, setImageHeight] = useState<number>(0);
  const [imageTitle, setImageTitle] = useState<string>('DotoriCapture');

  // Interactive Snipping Mode
  const [isSnipping, setIsSnipping] = useState<boolean>(false);
  const [snippingSource, setSnippingSource] = useState<string | null>(null);

  // Shapes & History Undo / Redo
  const [shapes, setShapes] = useState<EditorShape[]>([]);
  const [history, setHistory] = useState<EditorShape[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Active Tooling State
  const [activeTool, setActiveTool] = useState<ToolType>('pen');
  const [color, setColor] = useState<string>('#ef4444');
  const [strokeWidth, setStrokeWidth] = useState<number>(4);
  const [fillColor, setFillColor] = useState<string | undefined>(undefined);
  const [stepNumber, setStepNumber] = useState<number>(1);
  const [stampIcon, setStampIcon] = useState<string>('check');

  // Adjustments & Transforms
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [adjustments, setAdjustments] = useState<ImageAdjustment>({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    grayscale: false,
    invert: false,
    sepia: false,
  });

  const [transforms, setTransforms] = useState<TransformState>({
    rotation: 0,
    flipH: false,
    flipV: false,
  });

  const [zoom, setZoom] = useState<number>(1.0);

  // Recent Captures Gallery
  const [galleryItems, setGalleryItems] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('dotori_capture_gallery');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const canvasRef = useRef<InteractiveCanvasHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang] || translations.ko;

  // Language persistence
  const handleSelectLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  // Agree to terms
  const handleAgreeLegal = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    setIsFirstLaunch(false);
    setShowLegalModal(false);
  };

  // Show Toast banner
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Save gallery items to localStorage
  const saveToGallery = (item: HistoryItem) => {
    setGalleryItems((prev) => {
      const updated = [item, ...prev.slice(0, 19)]; // Keep latest 20
      try {
        localStorage.setItem('dotori_capture_gallery', JSON.stringify(updated));
      } catch (e) {
        console.warn('LocalStorage gallery full, truncated', e);
      }
      return updated;
    });
  };

  // Push new state to history for Undo/Redo
  const handleAddShape = (shape: EditorShape) => {
    setShapes((prev) => {
      const nextShapes = [...prev, shape];
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(nextShapes);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      return nextShapes;
    });
  };

  // Undo / Redo Handlers
  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setShapes(history[newIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setShapes(history[newIndex]);
    }
  };

  // Reset to clean canvas
  const handleReset = () => {
    if (window.confirm('모든 주석과 편집을 초기화하시겠습니까?')) {
      setShapes([]);
      setHistory([[]]);
      setHistoryIndex(0);
      setStepNumber(1);
      setAdjustments({
        brightness: 0,
        contrast: 0,
        saturation: 0,
        grayscale: false,
        invert: false,
        sepia: false,
      });
      setTransforms({ rotation: 0, flipH: false, flipV: false });
    }
  };

  // Transforms
  const handleRotateLeft = () => {
    setTransforms((prev) => ({
      ...prev,
      rotation: ((prev.rotation - 90 + 360) % 360),
    }));
  };

  const handleRotateRight = () => {
    setTransforms((prev) => ({
      ...prev,
      rotation: ((prev.rotation + 90) % 360),
    }));
  };

  const handleFlipH = () => {
    setTransforms((prev) => ({ ...prev, flipH: !prev.flipH }));
  };

  const handleFlipV = () => {
    setTransforms((prev) => ({ ...prev, flipV: !prev.flipV }));
  };

  // Load new captured/imported image into workspace
  const loadNewImage = useCallback(
    (dataUrl: string, width: number, height: number, title?: string) => {
      setImageSrc(dataUrl);
      setImageWidth(width);
      setImageHeight(height);
      setImageTitle(title || `DotoriCapture_${Date.now()}`);
      setShapes([]);
      setHistory([[]]);
      setHistoryIndex(0);
      setStepNumber(1);
      setTransforms({ rotation: 0, flipH: false, flipV: false });

      // Calculate initial zoom to fit comfortably in viewport
      const maxW = window.innerWidth - (isMobileView ? 40 : 120);
      const maxH = window.innerHeight - 200;
      const initialZoom = Math.min(1.0, Math.min(maxW / width, maxH / height));
      setZoom(Math.max(0.3, initialZoom));

      // Save to gallery
      const historyItem: HistoryItem = {
        id: `cap-${Date.now()}`,
        dataUrl,
        timestamp: Date.now(),
        width,
        height,
        name: title || `Capture_${width}x${height}`,
      };
      saveToGallery(historyItem);

      // Auto-copy to clipboard if enabled
      if (autoCopy) {
        copyDataUrlToClipboard(dataUrl).then((success) => {
          if (success) {
            triggerToast(t.clipboardCopied);
          }
        });
      }

      // Confetti burst
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      });
    },
    [autoCopy, isMobileView, t]
  );

  // Capture execution with optional delay timer
  const executeCapture = async (mode: 'fullscreen' | 'region' | 'window') => {
    if (delayTimer > 0) {
      setCountdown(delayTimer);
      for (let sec = delayTimer; sec > 0; sec--) {
        setCountdown(sec);
        await new Promise((r) => setTimeout(r, 1000));
      }
      setCountdown(null);
    }

    const native = (window as any).dotoriNative;

    // Desktop WebView2 Region Capture: show desktop crosshair pointer directly without hiding/altering app
    if (mode === 'region' && native && typeof native.captureRegionNative === 'function') {
      try {
        const res = await captureRegionNative();
        if (!res || res.cancelled) return;
        loadNewImage(res.dataUrl, res.width, res.height, res.title || 'Region_Capture');
        triggerToast('선택한 영역이 캡처되었습니다!');
      } catch (err: any) {
        console.error('Native region capture error:', err);
        alert('영역 캡처 중 오류가 발생했습니다: ' + (err.message || err));
      }
      return;
    }

    if (native?.hideWindow) {
      try {
        await native.hideWindow();
        // Wait briefly for the window to vanish from screen
        await new Promise((r) => setTimeout(r, 260));
      } catch (e) {
        console.warn('Native hideWindow failed:', e);
      }
    }

    try {
      const res = await captureDisplayMedia(mode === 'window');

      if (native?.showWindow) {
        try {
          await native.showWindow();
        } catch (e) {}
      }

      if (mode === 'region') {
        // Open Snipping Overlay for rectangular cropping
        setSnippingSource(res.dataUrl);
        setImageWidth(res.width);
        setImageHeight(res.height);
        setIsSnipping(true);
      } else {
        loadNewImage(res.dataUrl, res.width, res.height, res.title);
        triggerToast('화면이 성공적으로 캡처되었습니다!');
      }
    } catch (err: any) {
      if (native?.showWindow) {
        try {
          await native.showWindow();
        } catch (e) {}
      }
      if (err.name !== 'NotAllowedError') {
        console.error('Screen capture error:', err);
        alert('화면 캡처 중 오류가 발생했습니다: ' + (err.message || err));
      }
    }
  };

  // Clipboard Paste listener (Global Ctrl+V)
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      // Do not intercept if user is typing in an input
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.clipboardData && e.clipboardData.items) {
        for (let i = 0; i < e.clipboardData.items.length; i++) {
          const item = e.clipboardData.items[i];
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              const res = await loadImageFromFile(file);
              loadNewImage(res.dataUrl, res.width, res.height, 'Clipboard_Image');
              triggerToast('클립보드 이미지를 불러왔습니다!');
              return;
            }
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [loadNewImage]);

  // Global Keyboard Shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+C, Ctrl+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          e.preventDefault();
          handleUndo();
        } else if (e.key === 'y') {
          e.preventDefault();
          handleRedo();
        } else if (e.key === 'c' && imageSrc) {
          e.preventDefault();
          handleQuickCopy();
        } else if (e.key === 's' && imageSrc) {
          e.preventDefault();
          handleQuickSave();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [imageSrc, historyIndex, history]);

  // Quick Copy Action
  const handleQuickCopy = async () => {
    const canvas = canvasRef.current?.getFinalCanvas();
    if (!canvas) return;
    const ok = await copyCanvasToClipboard(canvas);
    if (ok) {
      triggerToast(t.clipboardCopied);
      confetti({ particleCount: 30, spread: 50 });
    } else {
      triggerToast(t.clipboardFailed);
    }
  };

  // Quick Save Action (PNG - 다른 이름으로 저장)
  const handleQuickSave = async () => {
    const canvas = canvasRef.current?.getFinalCanvas();
    if (!canvas) return;
    const res = await downloadCanvasImage(canvas, 'png', 1.0, imageTitle);
    if (res.success) {
      triggerToast(res.filePath ? `저장 완료: ${res.filePath}` : '이미지가 저장되었습니다!');
      confetti({ particleCount: 30, spread: 50 });
    }
  };

  // Export as specific formats
  const handleSaveJpg = async () => {
    const canvas = canvasRef.current?.getFinalCanvas();
    if (!canvas) return;
    const res = await downloadCanvasImage(canvas, 'jpeg', 0.95, imageTitle);
    if (res.success) {
      triggerToast(res.filePath ? `저장 완료: ${res.filePath}` : 'JPG 이미지가 저장되었습니다!');
    }
  };

  const handleSaveWebp = async () => {
    const canvas = canvasRef.current?.getFinalCanvas();
    if (!canvas) return;
    const res = await downloadCanvasImage(canvas, 'webp', 0.95, imageTitle);
    if (res.success) {
      triggerToast(res.filePath ? `저장 완료: ${res.filePath}` : 'WebP 이미지가 저장되었습니다!');
    }
  };

  const handleExportPdf = () => {
    const canvas = canvasRef.current?.getFinalCanvas();
    if (!canvas) return;
    exportCanvasToPdf(canvas, imageTitle);
    triggerToast('PDF 문서로 저장되었습니다!');
  };

  const handlePrint = () => {
    const canvas = canvasRef.current?.getFinalCanvas();
    if (!canvas) return;
    printCanvasImage(canvas);
  };

  // File Upload trigger
  const handleOpenFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadImageFromFile(file).then((res) => {
        loadNewImage(res.dataUrl, res.width, res.height, res.title);
        triggerToast('이미지를 불러왔습니다!');
      });
    }
    e.target.value = '';
  };

  // Drag and Drop files onto window
  const handleDropFile = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        loadImageFromFile(file).then((res) => {
          loadNewImage(res.dataUrl, res.width, res.height, res.title);
          triggerToast('드래그한 이미지를 불러왔습니다!');
        });
      }
    }
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDropFile}
      className="relative w-screen h-screen flex flex-col bg-[#090a10] text-gray-100 overflow-hidden font-['Inter','Noto_Sans_KR',sans-serif]"
    >
      {/* Ambient Radial Gradient Mesh Glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none animate-ambient-glow" />
      <div className="absolute bottom-10 right-1/4 w-[550px] h-[550px] bg-pink-600/15 rounded-full blur-[140px] pointer-events-none animate-ambient-glow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[160px] pointer-events-none" />

      {/* 1. Dotori Family Master Header */}
      <Header
        theme={theme}
        onSelectTheme={handleSelectTheme}
        currentLang={lang}
        onSelectLang={handleSelectLang}
        onOpenLegal={() => setShowLegalModal(true)}
        onOpenAbout={() => setShowAboutModal(true)}
        isMobileView={isMobileView}
        onToggleMobileView={() => setIsMobileView(!isMobileView)}
        hasImage={!!imageSrc}
        onQuickCopy={handleQuickCopy}
        onQuickSave={handleQuickSave}
      />

      {/* 2. Top Capture Action Bar */}
      <div className="h-14 px-3 sm:px-5 bg-[#0e0f18]/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar z-30 select-none">
        {/* Left: Capture Action Triggers */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Full Screen Capture */}
          <button
            onClick={() => executeCapture('fullscreen')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-pink-500/20 transition cursor-pointer"
            title={t.fullScreenCapture}
          >
            <Camera className="w-4 h-4" />
            <span>{t.fullScreenCapture}</span>
          </button>

          {/* Region Snipping Capture */}
          <button
            onClick={() => executeCapture('region')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/10 transition cursor-pointer"
            title={t.regionCapture}
          >
            <Crop className="w-4 h-4 text-pink-400" />
            <span>{t.regionCapture}</span>
          </button>

          {/* Window / App Capture */}
          <button
            onClick={() => executeCapture('window')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-medium border border-white/5 transition cursor-pointer"
            title={t.windowCapture}
          >
            <AppWindow className="w-4 h-4 text-indigo-400" />
            <span className="hidden sm:inline">{t.windowCapture}</span>
          </button>

          {/* Paste from Clipboard */}
          <button
            onClick={async () => {
              const res = await readImageFromClipboard();
              if (res) {
                loadNewImage(res.dataUrl, res.width, res.height, 'Clipboard_Image');
                triggerToast('클립보드 이미지를 불러왔습니다!');
              } else {
                triggerToast('클립보드에 복사된 이미지가 없습니다. Ctrl+V를 눌러보세요.');
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-medium border border-white/5 transition cursor-pointer"
            title={t.pasteClipboard}
          >
            <Clipboard className="w-4 h-4 text-teal-400" />
            <span className="hidden md:inline">{t.pasteClipboard}</span>
          </button>

          {/* Open Image File */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-medium border border-white/5 transition cursor-pointer"
            title={t.openImageFile}
          >
            <FolderOpen className="w-4 h-4 text-amber-400" />
            <span className="hidden lg:inline">{t.openImageFile}</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleOpenFile}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* Center: Delay Timer Pill & Auto Copy Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Delay Timer Dropdown */}
          <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-xl border border-white/10 text-xs">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[11px] text-gray-400 hidden sm:inline">{t.delayTimer}:</span>
            {([0, 3, 5, 10] as CaptureDelay[]).map((sec) => (
              <button
                key={sec}
                onClick={() => setDelayTimer(sec)}
                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                  delayTimer === sec ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {sec === 0 ? '0s' : `${sec}s`}
              </button>
            ))}
          </div>

          {/* Auto Copy Checkbox Toggle */}
          <label className="hidden md:flex items-center gap-1.5 text-[11px] text-gray-300 cursor-pointer select-none px-2 py-1 rounded-xl hover:bg-white/5">
            <input
              type="checkbox"
              checked={autoCopy}
              onChange={(e) => setAutoCopy(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-pink-500 focus:ring-pink-500 bg-white/10 border-white/20"
            />
            <span>{t.autoCopyToggle}</span>
          </label>
        </div>

        {/* Right: Export & Gallery Trigger */}
        <div className="flex items-center gap-1.5 shrink-0">
          {imageSrc && (
            <>
              {/* Save JPG */}
              <button
                onClick={handleSaveJpg}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium border border-white/5 transition cursor-pointer"
                title={t.saveAsJpg}
              >
                JPG
              </button>

              {/* Save WebP */}
              <button
                onClick={handleSaveWebp}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium border border-white/5 transition cursor-pointer"
                title={t.saveAsWebp}
              >
                WebP
              </button>

              {/* Export PDF */}
              <button
                onClick={handleExportPdf}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
                title={t.exportPdf}
              >
                <FileText className="w-4 h-4 text-indigo-400" />
              </button>

              {/* Print */}
              <button
                onClick={handlePrint}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
                title={t.printImage}
              >
                <Printer className="w-4 h-4 text-emerald-400" />
              </button>
            </>
          )}

          {/* Gallery Button */}
          <button
            onClick={() => setShowGallery(!showGallery)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-medium border border-white/10 transition cursor-pointer"
            title={t.gallery}
          >
            <Layers className="w-3.5 h-3.5 text-pink-400" />
            <span className="hidden sm:inline">{t.gallery}</span>
            {galleryItems.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-pink-500 text-white text-[9px] font-bold flex items-center justify-center">
                {galleryItems.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Annotation & Editing Toolbar */}
      {imageSrc && (
        <Toolbar
          lang={lang}
          activeTool={activeTool}
          onSelectTool={setActiveTool}
          color={color}
          onChangeColor={setColor}
          strokeWidth={strokeWidth}
          onChangeStrokeWidth={setStrokeWidth}
          fillColor={fillColor}
          onToggleFill={() => setFillColor(fillColor ? undefined : `${color}40`)}
          stepNumber={stepNumber}
          onChangeStepNumber={setStepNumber}
          stampIcon={stampIcon}
          onSelectStamp={setStampIcon}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onReset={handleReset}
          onRotateLeft={handleRotateLeft}
          onRotateRight={handleRotateRight}
          onFlipH={handleFlipH}
          onFlipV={handleFlipV}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          zoom={zoom}
          onZoomIn={() => setZoom((z) => Math.min(5.0, z * 1.2))}
          onZoomOut={() => setZoom((z) => Math.max(0.25, z * 0.8))}
          onZoomFit={() => {
            const maxW = window.innerWidth - (isMobileView ? 40 : 120);
            const maxH = window.innerHeight - 200;
            const fitZoom = Math.min(1.0, Math.min(maxW / imageWidth, maxH / imageHeight));
            setZoom(Math.max(0.25, fitZoom));
          }}
        />
      )}

      {/* 4. Filter Adjustments Floating Panel */}
      {showFilters && imageSrc && (
        <FilterPanel
          lang={lang}
          adjustments={adjustments}
          onChangeAdjustments={setAdjustments}
          onResetAdjustments={() =>
            setAdjustments({
              brightness: 0,
              contrast: 0,
              saturation: 0,
              grayscale: false,
              invert: false,
              sepia: false,
            })
          }
        />
      )}

      {/* 5. Main Canvas / Workspace Area */}
      <main className="flex-1 relative flex items-center justify-center overflow-hidden p-2">
        {imageSrc ? (
          isMobileView ? (
            /* Smartphone Frame Simulation (Dotori Signature Feature) */
            <div className="relative w-[380px] h-[780px] rounded-[52px] bg-black p-3.5 shadow-[0_0_60px_rgba(0,0,0,0.8)] border-[5px] border-[#252738] flex flex-col items-center overflow-hidden animate-in zoom-in-95 duration-200">
              {/* Dynamic Island Notch */}
              <div className="absolute top-5 w-24 h-5 rounded-full bg-black border border-white/10 z-30 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#111] border border-white/20" />
              </div>

              {/* Screen Bezel Inside Frame */}
              <div className="w-full h-full rounded-[42px] overflow-hidden relative flex items-center justify-center bg-[#090a10]">
                <InteractiveCanvas
                  ref={canvasRef}
                  imageSrc={imageSrc}
                  imageWidth={imageWidth}
                  imageHeight={imageHeight}
                  shapes={shapes}
                  onAddShape={handleAddShape}
                  activeTool={activeTool}
                  color={color}
                  strokeWidth={strokeWidth}
                  fillColor={fillColor}
                  stepNumber={stepNumber}
                  onIncrementStep={() => setStepNumber((s) => s + 1)}
                  stampIcon={stampIcon}
                  adjustments={adjustments}
                  transforms={transforms}
                  zoom={zoom}
                  onZoomChange={setZoom}
                  onApplyCrop={(cropped, w, h) => loadNewImage(cropped, w, h, `${imageTitle}_Cropped`)}
                  onCancelCrop={() => setActiveTool('select')}
                />
              </div>
            </div>
          ) : (
            /* Wide Desktop Workspace */
            <InteractiveCanvas
              ref={canvasRef}
              imageSrc={imageSrc}
              imageWidth={imageWidth}
              imageHeight={imageHeight}
              shapes={shapes}
              onAddShape={handleAddShape}
              activeTool={activeTool}
              color={color}
              strokeWidth={strokeWidth}
              fillColor={fillColor}
              stepNumber={stepNumber}
              onIncrementStep={() => setStepNumber((s) => s + 1)}
              stampIcon={stampIcon}
              adjustments={adjustments}
              transforms={transforms}
              zoom={zoom}
              onZoomChange={setZoom}
              onApplyCrop={(cropped, w, h) => loadNewImage(cropped, w, h, `${imageTitle}_Cropped`)}
              onCancelCrop={() => setActiveTool('select')}
            />
          )
        ) : (
          /* Empty State: Quick Capture Start View */
          <div className="flex flex-col items-center justify-center max-w-lg p-8 rounded-3xl glass-panel border border-white/15 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-200 space-y-5">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-1 shadow-2xl flex items-center justify-center">
              <Camera className="w-10 h-10 text-white animate-pulse" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-black bg-gradient-to-r from-white via-indigo-100 to-pink-200 bg-clip-text text-transparent">
                {t.emptyCanvasTitle}
              </h2>
              <p className="text-xs text-gray-400 leading-relaxed max-w-md">
                {t.emptyCanvasDesc}
              </p>
            </div>

            {/* Quick Actions Buttons in Empty State - AlCapture Style Direct Capture First */}
            <div className="w-full space-y-3 pt-2">
              <button
                onClick={() => executeCapture('region')}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-pink-500 via-indigo-600 to-purple-600 hover:from-pink-600 hover:to-indigo-700 text-white font-black text-base shadow-xl shadow-pink-500/30 transition transform hover:scale-[1.02] flex items-center justify-center gap-3 cursor-pointer group"
              >
                <Crop className="w-6 h-6 text-pink-200 group-hover:rotate-12 transition" />
                <span>새 캡처 (영역 드래그)</span>
              </button>

              <div className="grid grid-cols-3 gap-2 w-full pt-1">
                <button
                  onClick={() => executeCapture('fullscreen')}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/10 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  title={t.fullScreenCapture}
                >
                  <Camera className="w-3.5 h-3.5 text-pink-400" />
                  <span>전체화면</span>
                </button>

                <button
                  onClick={async () => {
                    const res = await readImageFromClipboard();
                    if (res) {
                      loadNewImage(res.dataUrl, res.width, res.height, 'Clipboard_Image');
                      triggerToast('클립보드 이미지를 불러왔습니다!');
                    } else {
                      triggerToast('클립보드에 복사된 이미지가 없습니다.');
                    }
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium border border-white/5 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Clipboard className="w-3.5 h-3.5 text-teal-400" />
                  <span>붙여넣기</span>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium border border-white/5 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>열기</span>
                </button>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-gray-500 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>100% 로컬 프라이버시 • 개인정보 및 사용 데이터 수집 제로</span>
            </div>
          </div>
        )}
      </main>

      {/* 6. Interactive Snipping Overlay */}
      {isSnipping && snippingSource && (
        <SnippingOverlay
          lang={lang}
          sourceImage={snippingSource}
          imageWidth={imageWidth}
          imageHeight={imageHeight}
          onComplete={(cropped, w, h) => {
            setIsSnipping(false);
            setSnippingSource(null);
            loadNewImage(cropped, w, h, 'Region_Capture');
            triggerToast('선택한 영역이 캡처되었습니다!');
          }}
          onCancel={() => {
            setIsSnipping(false);
            setSnippingSource(null);
          }}
        />
      )}

      {/* 7. Delay Countdown Overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex flex-col items-center justify-center gap-4 text-white select-none">
          <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center text-5xl font-black shadow-2xl animate-bounce">
            {countdown}
          </div>
          <p className="text-sm font-semibold text-gray-300">
            {countdown}
            {t.countdownNotice}
          </p>
        </div>
      )}

      {/* 8. Recent Captures Gallery Drawer */}
      {showGallery && (
        <HistoryGallery
          lang={lang}
          items={galleryItems}
          onSelect={(item) => {
            loadNewImage(item.dataUrl, item.width, item.height, item.name);
            setShowGallery(false);
          }}
          onDelete={(id) => {
            const updated = galleryItems.filter((i) => i.id !== id);
            setGalleryItems(updated);
            localStorage.setItem('dotori_capture_gallery', JSON.stringify(updated));
          }}
          onClearAll={() => {
            if (window.confirm('보관함의 모든 캡처 기록을 삭제하시겠습니까?')) {
              setGalleryItems([]);
              localStorage.removeItem('dotori_capture_gallery');
            }
          }}
          onClose={() => setShowGallery(false)}
          onCopy={async (item) => {
            const img = new Image();
            img.onload = async () => {
              const canvas = document.createElement('canvas');
              canvas.width = item.width;
              canvas.height = item.height;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.drawImage(img, 0, 0);
                const ok = await copyCanvasToClipboard(canvas);
                if (ok) triggerToast(t.clipboardCopied);
              }
            };
            img.src = item.dataUrl;
          }}
          onDownload={(item) => {
            const link = document.createElement('a');
            link.href = item.dataUrl;
            link.download = `${item.name}.png`;
            link.click();
          }}
        />
      )}

      {/* 9. Floating Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#12131D]/95 border border-pink-500/40 text-white text-xs font-semibold shadow-2xl backdrop-blur-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 10. Mandatory Terms of Service & Copyright Notice Modal */}
      {(isFirstLaunch || showLegalModal) && (
        <LegalNoticeModal
          lang={lang}
          isFirstLaunch={isFirstLaunch}
          onAgree={handleAgreeLegal}
          onClose={() => setShowLegalModal(false)}
        />
      )}

      {/* 11. About Modal */}
      {showAboutModal && (
        <AboutModal
          lang={lang}
          onClose={() => setShowAboutModal(false)}
          onOpenLegal={() => setShowLegalModal(true)}
        />
      )}
    </div>
  );
};
export default App;

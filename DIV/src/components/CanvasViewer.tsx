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

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  ImageItem, 
  FilterSettings, 
  TransformSettings, 
  CropRect, 
  WatermarkSettings,
  ColorPickData
} from '../types/image';
import { 
  loadImageElement, 
  processImageToCanvas, 
  buildCssFilterString,
  samplePixelColor 
} from '../utils/imageProcessing';
import { Check, Copy } from 'lucide-react';

// Keep recently preloaded images pinned so Next/Prev on high-res photos is instantaneous
const PRELOAD_CACHE = new Map<string, HTMLImageElement>();
const PRELOAD_CACHE_MAX = 8;

function preloadImageSrc(src: string) {
  if (!src || PRELOAD_CACHE.has(src)) return;
  const img = new Image();
  img.decoding = 'async';
  if (src.startsWith('http')) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = () => {
    img.decode?.().catch(() => {});
  };
  img.src = src;
  PRELOAD_CACHE.set(src, img);
  if (PRELOAD_CACHE.size > PRELOAD_CACHE_MAX) {
    const oldestKey = PRELOAD_CACHE.keys().next().value;
    if (oldestKey) PRELOAD_CACHE.delete(oldestKey);
  }
}

interface CanvasViewerProps {
  currentImage: ImageItem | null;
  preloadSrcs?: string[];
  filters: FilterSettings;
  transform: TransformSettings;
  cropRect: CropRect | null;
  onUpdateCropRect: (rect: CropRect | null) => void;
  onCommitCrop?: (rect: CropRect) => void;
  onCloseCrop?: () => void;
  watermark: WatermarkSettings;
  isCropActive: boolean;
  isCompareActive: boolean;
  isLoupeActive: boolean;
  isFullscreen?: boolean;
  zoomScale: number;
  onZoomChange: (newScale: number) => void;
  isCustomZoom?: boolean;
  onCustomZoomChange?: (custom: boolean) => void;
  panOffset: { x: number; y: number };
  onPanChange: (newOffset: { x: number; y: number }) => void;
  onFitToScreen: () => void;
  onToggleFullscreen?: () => void;
  onColorPicked?: (data: ColorPickData) => void;
  onPrevImage?: () => void;
  onNextImage?: () => void;
  onDimensionsResolved?: (id: string, width: number, height: number) => void;
}

export const CanvasViewer: React.FC<CanvasViewerProps> = ({
  currentImage,
  preloadSrcs = [],
  filters,
  transform,
  cropRect,
  onUpdateCropRect,
  onCommitCrop,
  onCloseCrop,
  watermark,
  isCropActive,
  isCompareActive,
  isLoupeActive,
  isFullscreen = false,
  zoomScale,
  onZoomChange,
  isCustomZoom = false,
  onCustomZoomChange,
  panOffset,
  onPanChange,
  onFitToScreen,
  onToggleFullscreen,
  onColorPicked,
  onPrevImage,
  onNextImage,
  onDimensionsResolved,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mediaBoxRef = useRef<HTMLDivElement>(null);
  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastFittedIdRef = useRef<string | null>(null);
  const effDimsRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const panOffsetRef = useRef(panOffset);
  panOffsetRef.current = panOffset;
  const isCustomZoomRef = useRef(isCustomZoom);
  isCustomZoomRef.current = isCustomZoom;
  const [renderedImageId, setRenderedImageId] = useState<string | null>(null);
  const [containerHeight, setContainerHeight] = useState<number>(0);

  const activeRenderCrop = isCropActive ? null : cropRect;
  const useCanvasMode = Boolean(
    (isCropActive && (transform.rotation !== 0 || transform.flipH || transform.flipV)) ||
      activeRenderCrop ||
      filters.vignette > 0 ||
      (watermark && watermark.enabled && watermark.text.trim()) ||
      isCompareActive ||
      isLoupeActive
  );

  // Preload adjacent images in background for instant browsing
  useEffect(() => {
    for (const src of preloadSrcs) {
      preloadImageSrc(src);
    }
  }, [preloadSrcs]);

  // Mouse interaction state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Split compare divider position (0.0 to 1.0)
  const [compareSplit, setCompareSplit] = useState(0.5);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  // Loupe / Eyedropper state
  const [loupeData, setLoupeData] = useState<{ x: number; y: number; r: number; g: number; b: number; hex: string } | null>(null);
  const [copiedHex, setCopiedHex] = useState(false);

  // Active crop dragging handle: 'draw' | 'move' | 'nw' | 'ne' | 'se' | 'sw' | 'n' | 's' | 'w' | 'e' | null
  const [cropHandle, setCropHandle] = useState<string | null>(null);
  const [cropDragStart, setCropDragStart] = useState({ x: 0, y: 0 });
  const [initialCropRect, setInitialCropRect] = useState<CropRect | null>(null);
  const [draftCrop, setDraftCrop] = useState<CropRect>({ x: 0.15, y: 0.15, width: 0.7, height: 0.7 });

  useEffect(() => {
    if (isCropActive) {
      setDraftCrop(cropRect || { x: 0.15, y: 0.15, width: 0.7, height: 0.7 });
    } else {
      setCropHandle(null);
    }
  }, [isCropActive, currentImage?.id]);

  // Enter applies draft crop while in interactive crop mode
  useEffect(() => {
    if (!isCropActive) return;
    const handleCropKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (onCommitCrop) {
          onCommitCrop(draftCrop);
        } else {
          onUpdateCropRect(draftCrop);
          onCloseCrop?.();
        }
      }
    };
    window.addEventListener('keydown', handleCropKey, true);
    return () => window.removeEventListener('keydown', handleCropKey, true);
  }, [isCropActive, draftCrop, onCommitCrop, onUpdateCropRect, onCloseCrop]);

  // Window-level pointer tracking for interactive crop draw/move/resize
  useEffect(() => {
    if (!cropHandle || !isCropActive) return;

    const getNormCoords = (clientX: number, clientY: number) => {
      const box = mediaBoxRef.current?.getBoundingClientRect();
      if (!box || box.width <= 0 || box.height <= 0) return { nx: 0, ny: 0 };
      const nx = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
      const ny = Math.max(0, Math.min(1, (clientY - box.top) / box.height));
      return { nx, ny };
    };

    const onMove = (e: MouseEvent) => {
      const { nx, ny } = getNormCoords(e.clientX, e.clientY);
      const minSize = 0.02;

      if (cropHandle === 'draw') {
        const x1 = Math.min(cropDragStart.x, nx);
        const y1 = Math.min(cropDragStart.y, ny);
        const x2 = Math.max(cropDragStart.x, nx);
        const y2 = Math.max(cropDragStart.y, ny);
        setDraftCrop({
          x: x1,
          y: y1,
          width: Math.max(minSize, x2 - x1),
          height: Math.max(minSize, y2 - y1),
        });
        return;
      }

      if (!initialCropRect) return;
      const dx = nx - cropDragStart.x;
      const dy = ny - cropDragStart.y;

      if (cropHandle === 'move') {
        const nextX = Math.max(0, Math.min(1 - initialCropRect.width, initialCropRect.x + dx));
        const nextY = Math.max(0, Math.min(1 - initialCropRect.height, initialCropRect.y + dy));
        setDraftCrop({ ...initialCropRect, x: nextX, y: nextY });
        return;
      }

      let left = initialCropRect.x;
      let top = initialCropRect.y;
      let right = initialCropRect.x + initialCropRect.width;
      let bottom = initialCropRect.y + initialCropRect.height;

      if (cropHandle.includes('w')) left = Math.max(0, Math.min(right - minSize, initialCropRect.x + dx));
      if (cropHandle.includes('e')) right = Math.min(1, Math.max(left + minSize, initialCropRect.x + initialCropRect.width + dx));
      if (cropHandle.includes('n')) top = Math.max(0, Math.min(bottom - minSize, initialCropRect.y + dy));
      if (cropHandle.includes('s')) bottom = Math.min(1, Math.max(top + minSize, initialCropRect.y + initialCropRect.height + dy));

      setDraftCrop({
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
      });
    };

    const onUp = () => {
      setCropHandle(null);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [cropHandle, isCropActive, cropDragStart, initialCropRect]);

  // Loaded HTMLImageElement cache
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);

  // Load and render image when source or filters change
  useEffect(() => {
    if (!currentImage) return;

    let isCancelled = false;

    const render = async () => {
      try {
        const cached = PRELOAD_CACHE.get(currentImage.src);
        const img = cached && cached.complete && cached.naturalWidth > 0
          ? cached
          : await loadImageElement(currentImage.src);
        if (img.decode) {
          await img.decode().catch(() => {});
        }
        if (isCancelled) return;
        loadedImageRef.current = img;
        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;
        if (natW > 0 && natH > 0 && (currentImage.width === 0 || currentImage.height === 0)) {
          onDimensionsResolved?.(currentImage.id, natW, natH);
        }

        const isRot90 = transform.rotation === 90 || transform.rotation === 270;
        let effW = isRot90 ? natH : natW;
        let effH = isRot90 ? natW : natH;

        if (useCanvasMode && mainCanvasRef.current) {
          const target = mainCanvasRef.current;
          const isUnedited =
            transform.rotation === 0 &&
            !transform.flipH &&
            !transform.flipV &&
            !activeRenderCrop &&
            !(watermark && watermark.enabled && watermark.text.trim()) &&
            filters.brightness === 0 &&
            filters.exposure === 0 &&
            filters.contrast === 0 &&
            filters.saturation === 0 &&
            filters.temperature === 0 &&
            filters.vignette === 0 &&
            filters.blur === 0 &&
            !filters.grayscale &&
            !filters.sepia &&
            !filters.invert;

          if (isUnedited) {
            target.width = natW;
            target.height = natH;
            const ctx = target.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, natW, natH);
              ctx.drawImage(img, 0, 0);
            }
          } else {
            const renderedCanvas = await processImageToCanvas(
              img,
              filters,
              transform,
              activeRenderCrop,
              watermark
            );
            if (isCancelled || !mainCanvasRef.current) return;
            target.width = renderedCanvas.width;
            target.height = renderedCanvas.height;
            const ctx = target.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, target.width, target.height);
              ctx.drawImage(renderedCanvas, 0, 0);
            }
          }
          effW = target.width;
          effH = target.height;
        }

        effDimsRef.current = { w: effW, h: effH };
        if (containerRef.current && !isCancelled) {
          setContainerHeight(containerRef.current.clientHeight);
        }

        // Center & optionally fit when switching image or rotating
        const fitKey = `${currentImage.id}:${transform.rotation}`;
        if (lastFittedIdRef.current !== fitKey && containerRef.current && effW > 0 && effH > 0) {
          lastFittedIdRef.current = fitKey;
          // Always dead-center on image change
          onPanChange({ x: 0, y: 0 });
          // Preserve user zoom ratio if zoomed in/out manually; otherwise fit to screen
          if (!isCustomZoomRef.current) {
            const vpW = containerRef.current.clientWidth || window.innerWidth;
            const vpH = containerRef.current.clientHeight || window.innerHeight;
            const scaleX = (vpW * (isFullscreen ? 1.0 : 0.9)) / effW;
            const scaleY = (vpH * (isFullscreen ? 1.0 : 0.88)) / effH;
            const fitZoom = Math.max(0.01, Math.min(1.0, scaleX, scaleY));
            onZoomChange(fitZoom);
          }
        }

        if (!isCancelled) {
          setRenderedImageId(currentImage.id);
        }

        // Also render original canvas if compare is enabled
        if (isCompareActive) {
          const origImg = await loadImageElement(currentImage.originalSrc);
          if (isCancelled || !originalCanvasRef.current) return;
          const origTarget = originalCanvasRef.current;
          origTarget.width = origImg.naturalWidth || origImg.width;
          origTarget.height = origImg.naturalHeight || origImg.height;
          const origCtx = origTarget.getContext('2d');
          if (origCtx) {
            origCtx.clearRect(0, 0, origTarget.width, origTarget.height);
            origCtx.drawImage(origImg, 0, 0);
          }
        }
      } catch (err) {
        console.error('Failed to render canvas image', err);
        if (!isCancelled && mainCanvasRef.current) {
          const target = mainCanvasRef.current;
          const ctx = target.getContext('2d');
          ctx?.clearRect(0, 0, target.width, target.height);
        }
      }
    };

    render();

    return () => {
      isCancelled = true;
    };
  }, [currentImage?.id, currentImage?.src, currentImage?.originalSrc, filters, transform, activeRenderCrop, watermark, isCompareActive, useCanvasMode]);

  // Keep fitted & centered if window / container resizes while in auto-fit mode
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      const vpW = el.clientWidth;
      const vpH = el.clientHeight;
      if (vpH > 0) setContainerHeight(vpH);
      const { w, h } = effDimsRef.current;
      if (w <= 0 || h <= 0) return;
      if (vpW <= 0 || vpH <= 0) return;
      if (!isCustomZoomRef.current) {
        const scaleX = (vpW * (isFullscreen ? 1.0 : 0.9)) / w;
        const scaleY = (vpH * (isFullscreen ? 1.0 : 0.88)) / h;
        const fitZoom = Math.max(0.01, Math.min(1.0, scaleX, scaleY));
        onZoomChange(fitZoom);
        onPanChange({ x: 0, y: 0 });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen, onZoomChange, onPanChange]);

  const effW = effDimsRef.current.w || (transform.rotation === 90 || transform.rotation === 270 ? currentImage?.height : currentImage?.width) || 0;
  const effH = effDimsRef.current.h || (transform.rotation === 90 || transform.rotation === 270 ? currentImage?.width : currentImage?.height) || 0;
  const isOverflowingVertically = containerHeight > 0 && effH * zoomScale > containerHeight;

  // Mouse wheel: default is Prev/Next image (Ctrl+Wheel or Alt+Wheel for zoom)
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey || e.altKey || e.metaKey) {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const topPad = isFullscreen ? 0 : 8;
      const dx = e.clientX - rect.left - rect.width / 2;
      const dy = isOverflowingVertically
        ? e.clientY - rect.top - topPad
        : e.clientY - rect.top - rect.height / 2;

      const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
      const newZoom = Math.min(32, Math.max(0.01, zoomScale * zoomFactor));
      const ratio = newZoom / zoomScale;

      const newPanX = dx - (dx - panOffset.x) * ratio;
      const newPanY = dy - (dy - panOffset.y) * ratio;

      onCustomZoomChange?.(true);
      onZoomChange(newZoom);
      onPanChange({ x: newPanX, y: newPanY });
    } else {
      if (e.deltaY > 0) {
        onNextImage?.();
      } else if (e.deltaY < 0) {
        onPrevImage?.();
      }
    }
  }, [zoomScale, panOffset, isFullscreen, isOverflowingVertically, onZoomChange, onPanChange, onCustomZoomChange, onNextImage, onPrevImage]);

  // Mouse Down
  const handleMouseDown = (e: React.MouseEvent) => {
    // Middle click (wheel click) immediately toggles fullscreen / maximize
    if (e.button === 1) {
      e.preventDefault();
      onToggleFullscreen?.();
      return;
    }

    // Left click
    if (e.button === 0) {
      if (isLoupeActive && loupeData) {
        // Copy color to clipboard
        navigator.clipboard.writeText(loupeData.hex);
        setCopiedHex(true);
        setTimeout(() => setCopiedHex(false), 1500);
        if (onColorPicked) onColorPicked(loupeData);
        return;
      }

      setIsDragging(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  // Mouse Move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    // 1. Pan image
    if (isDragging && !cropHandle && !isDraggingSplit) {
      onPanChange({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }

    // 2. Drag Split Compare
    if (isDraggingSplit) {
      const relX = Math.max(0.05, Math.min(0.95, (e.clientX - containerRect.left) / containerRect.width));
      setCompareSplit(relX);
    }

    // 3. Loupe pixel reader
    if (isLoupeActive && mainCanvasRef.current && mediaBoxRef.current) {
      const canvas = mainCanvasRef.current;
      const mouseX = e.clientX - containerRect.left;
      const mouseY = e.clientY - containerRect.top;
      const mediaBox = mediaBoxRef.current.getBoundingClientRect();
      const imgX = mediaBox.width > 0 ? ((e.clientX - mediaBox.left) / mediaBox.width) * canvas.width : -1;
      const imgY = mediaBox.height > 0 ? ((e.clientY - mediaBox.top) / mediaBox.height) * canvas.height : -1;

      if (imgX >= 0 && imgY >= 0 && imgX < canvas.width && imgY < canvas.height) {
        const color = samplePixelColor(canvas, imgX, imgY);
        setLoupeData({
          x: mouseX,
          y: mouseY,
          r: color.r,
          g: color.g,
          b: color.b,
          hex: color.hex,
        });
      } else {
        setLoupeData(null);
      }
    }
  };

  // Mouse Up
  const handleMouseUp = (e?: React.MouseEvent) => {
    setIsDragging(false);
    setIsDraggingSplit(false);
    setCropHandle(null);
  };

  // Double Click toggles between Fit to Screen and 100% Zoom
  const handleDoubleClick = () => {
    if (Math.abs(zoomScale - 1) < 0.1) {
      onFitToScreen();
    } else {
      onCustomZoomChange?.(true);
      onZoomChange(1.0);
      onPanChange({ x: 0, y: 0 });
    }
  };

  const isCanvasReady = Boolean(currentImage && renderedImageId === currentImage.id);
  const cssFilter = buildCssFilterString(filters);
  const invZoom = 1 / Math.max(0.05, zoomScale);
  const cropWpx = Math.max(1, Math.round(draftCrop.width * (effDimsRef.current.w || currentImage?.width || 0)));
  const cropHpx = Math.max(1, Math.round(draftCrop.height * (effDimsRef.current.h || currentImage?.height || 0)));

  const startCropDrag = (e: React.MouseEvent, mode: string) => {
    e.preventDefault();
    e.stopPropagation();
    const box = mediaBoxRef.current?.getBoundingClientRect();
    if (!box || box.width <= 0 || box.height <= 0) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - box.top) / box.height));
    setCropHandle(mode);
    setCropDragStart({ x: nx, y: ny });
    setInitialCropRect(draftCrop);
    if (mode === 'draw') {
      setDraftCrop({ x: nx, y: ny, width: 0.02, height: 0.02 });
    }
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      className={`relative w-full h-full overflow-hidden select-none ${
        isCropActive ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
      } flex justify-center ${
        isOverflowingVertically
          ? isFullscreen
            ? 'items-start'
            : 'items-start pt-2'
          : 'items-center'
      } ${
        isFullscreen ? 'bg-black' : 'checkerboard-bg'
      }`}
    >
      {/* Primary Media Container: Dead-Center when fitting, Top-Aligned when overflowing */}
      <div
        ref={mediaBoxRef}
        style={{
          width: !useCanvasMode && effW > 0 ? `${effW}px` : undefined,
          height: !useCanvasMode && effH > 0 ? `${effH}px` : undefined,
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
          transformOrigin: isOverflowingVertically ? 'top center' : 'center center',
          transition: 'none',
          opacity: isCanvasReady ? 1 : 0,
        }}
        className={`shrink-0 relative flex items-center justify-center ${
          isCropActive ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {useCanvasMode ? (
          <canvas
            ref={mainCanvasRef}
            className={`block max-w-none ${isFullscreen ? '' : 'shadow-2xl'}`}
            style={{ imageRendering: zoomScale > 3 ? 'pixelated' : 'auto' }}
          />
        ) : (
          currentImage && (
            <img
              src={currentImage.src}
              alt={currentImage.name}
              decoding="async"
              draggable={false}
              className={`block max-w-none ${isFullscreen ? '' : 'shadow-2xl'}`}
              style={{
                transform: `rotate(${transform.rotation}deg) scaleX(${transform.flipH ? -1 : 1}) scaleY(${transform.flipV ? -1 : 1})`,
                transformOrigin: 'center center',
                filter: cssFilter || undefined,
                imageRendering: zoomScale > 3 ? 'pixelated' : 'auto',
              }}
            />
          )
        )}

        {/* Interactive Crop Selection Overlay */}
        {isCropActive && isCanvasReady && (
          <div
            onMouseDown={(e) => startCropDrag(e, 'draw')}
            className="absolute inset-0 overflow-hidden cursor-crosshair z-20"
            title="드래그하여 자를 영역을 지정하세요"
          >
            <div
              onMouseDown={(e) => startCropDrag(e, 'move')}
              style={{
                left: `${draftCrop.x * 100}%`,
                top: `${draftCrop.y * 100}%`,
                width: `${draftCrop.width * 100}%`,
                height: `${draftCrop.height * 100}%`,
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)',
                border: `${Math.max(1, 2 * invZoom)}px solid #38bdf8`,
              }}
              className="absolute cursor-move"
            >
              {/* Rule-of-thirds guides */}
              <div className="absolute inset-0 pointer-events-none opacity-45">
                <div className="absolute left-1/3 top-0 bottom-0 bg-white/70" style={{ width: `${Math.max(0.5, invZoom)}px` }} />
                <div className="absolute left-2/3 top-0 bottom-0 bg-white/70" style={{ width: `${Math.max(0.5, invZoom)}px` }} />
                <div className="absolute top-1/3 left-0 right-0 bg-white/70" style={{ height: `${Math.max(0.5, invZoom)}px` }} />
                <div className="absolute top-2/3 left-0 right-0 bg-white/70" style={{ height: `${Math.max(0.5, invZoom)}px` }} />
              </div>

              {/* 8 Resize Handles */}
              {(
                [
                  { id: 'nw', left: '0%', top: '0%', cursor: 'nwse-resize' },
                  { id: 'n', left: '50%', top: '0%', cursor: 'ns-resize' },
                  { id: 'ne', left: '100%', top: '0%', cursor: 'nesw-resize' },
                  { id: 'e', left: '100%', top: '50%', cursor: 'ew-resize' },
                  { id: 'se', left: '100%', top: '100%', cursor: 'nwse-resize' },
                  { id: 's', left: '50%', top: '100%', cursor: 'ns-resize' },
                  { id: 'sw', left: '0%', top: '100%', cursor: 'nesw-resize' },
                  { id: 'w', left: '0%', top: '50%', cursor: 'ew-resize' },
                ] as const
              ).map((h) => (
                <div
                  key={h.id}
                  onMouseDown={(e) => startCropDrag(e, h.id)}
                  style={{
                    left: h.left,
                    top: h.top,
                    cursor: h.cursor,
                    width: `${12 * invZoom}px`,
                    height: `${12 * invZoom}px`,
                    marginLeft: `${-6 * invZoom}px`,
                    marginTop: `${-6 * invZoom}px`,
                    borderWidth: `${Math.max(1, 2 * invZoom)}px`,
                  }}
                  className="absolute bg-white border-sky-500 rounded-xs shadow"
                />
              ))}
            </div>
          </div>
        )}

        {/* Side-by-Side A/B Compare Overlay */}
        {isCompareActive && (
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${compareSplit * 100}%` }}
          >
            <canvas
              ref={originalCanvasRef}
              className="block max-w-none"
            />
          </div>
        )}
      </div>

      {/* Interactive Crop Floating Action Bar */}
      {isCropActive && isCanvasReady && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-900/95 border border-neutral-700 text-neutral-100 shadow-2xl backdrop-blur-md text-xs"
        >
          <span className="font-mono text-sky-300 font-semibold px-1">
            {cropWpx} × {cropHpx} px
          </span>
          <div className="h-4 w-px bg-neutral-700" />
          <button
            type="button"
            onClick={() => {
              if (onCommitCrop) {
                onCommitCrop(draftCrop);
              } else {
                onUpdateCropRect(draftCrop);
                onCloseCrop?.();
              }
            }}
            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer"
          >
            자르기 적용 (Enter)
          </button>
          {cropRect && (
            <button
              type="button"
              onClick={() => {
                onUpdateCropRect(null);
                onCloseCrop?.();
              }}
              className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 cursor-pointer"
            >
              원본 전체 복원
            </button>
          )}
          <button
            type="button"
            onClick={() => onCloseCrop?.()}
            className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
          >
            취소 (ESC)
          </button>
        </div>
      )}

      {/* Split Comparison Divider Line & Before/After Labels */}
      {isCompareActive && (
        <>
          <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-md bg-black/75 text-white text-[11px] font-semibold border border-white/15 pointer-events-none">
            원본 (Before)
          </div>
          <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-md bg-blue-600/90 text-white text-[11px] font-semibold border border-white/15 pointer-events-none">
            편집본 (After)
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-full bg-black/75 text-neutral-100 text-[11px] border border-white/15 pointer-events-none">
            ↔ 파란 분할선을 좌우로 드래그하여 원본과 편집본을 비교하세요
          </div>
          <div
            style={{ left: `${compareSplit * 100}%` }}
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsDraggingSplit(true);
            }}
            className="absolute top-0 bottom-0 w-1 bg-blue-500 shadow-md cursor-col-resize z-20 flex items-center justify-center hover:w-1.5 transition-all"
          >
            <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shadow-lg border border-white">
              ↔
            </div>
          </div>
        </>
      )}

      {/* Floating Loupe / Eyedropper Magnifier */}
      {isLoupeActive && loupeData && (
        <div
          style={{
            left: `${loupeData.x + 20}px`,
            top: `${loupeData.y + 20}px`,
          }}
          className="absolute pointer-events-none z-30 flex flex-col items-center bg-neutral-900/95 border border-neutral-700 rounded-lg p-2 shadow-2xl backdrop-blur-md"
        >
          {/* Swatch Circle */}
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-6 h-6 rounded-full border border-neutral-600 shadow-inner"
              style={{ backgroundColor: loupeData.hex }}
            />
            <span className="font-mono text-xs font-semibold text-neutral-100">
              {loupeData.hex}
            </span>
          </div>

          <div className="text-[10px] font-mono text-neutral-400">
            RGB: ({loupeData.r}, {loupeData.g}, {loupeData.b})
          </div>

          <div className="text-[9px] text-blue-400 mt-1 flex items-center gap-1">
            {copiedHex ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">복사됨!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>클릭하여 HEX 복사</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Empty State when no image is loaded */}
      {!currentImage && (
        <div className="text-center text-neutral-500 p-8 pointer-events-none">
          <p className="text-base font-medium">열린 이미지가 없습니다</p>
          <p className="text-xs mt-1">파일을 끌어다 놓거나 상단 [열기] 버튼을 누르세요</p>
        </div>
      )}
    </div>
  );
};

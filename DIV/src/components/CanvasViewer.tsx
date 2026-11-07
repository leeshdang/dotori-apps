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
  samplePixelColor 
} from '../utils/imageProcessing';
import { Check, Copy } from 'lucide-react';

interface CanvasViewerProps {
  currentImage: ImageItem | null;
  filters: FilterSettings;
  transform: TransformSettings;
  cropRect: CropRect | null;
  onUpdateCropRect: (rect: CropRect | null) => void;
  watermark: WatermarkSettings;
  isCropActive: boolean;
  isCompareActive: boolean;
  isLoupeActive: boolean;
  zoomScale: number;
  onZoomChange: (newScale: number) => void;
  panOffset: { x: number; y: number };
  onPanChange: (newOffset: { x: number; y: number }) => void;
  onFitToScreen: () => void;
  onColorPicked?: (data: ColorPickData) => void;
}

export const CanvasViewer: React.FC<CanvasViewerProps> = ({
  currentImage,
  filters,
  transform,
  cropRect,
  onUpdateCropRect,
  watermark,
  isCropActive,
  isCompareActive,
  isLoupeActive,
  zoomScale,
  onZoomChange,
  panOffset,
  onPanChange,
  onFitToScreen,
  onColorPicked,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);

  // Mouse interaction state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Split compare divider position (0.0 to 1.0)
  const [compareSplit, setCompareSplit] = useState(0.5);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  // Loupe / Eyedropper state
  const [loupeData, setLoupeData] = useState<{ x: number; y: number; r: number; g: number; b: number; hex: string } | null>(null);
  const [copiedHex, setCopiedHex] = useState(false);

  // Active crop dragging handle: 'move' | 'nw' | 'ne' | 'se' | 'sw' | 'n' | 's' | 'w' | 'e' | null
  const [cropHandle, setCropHandle] = useState<string | null>(null);
  const [cropDragStart, setCropDragStart] = useState({ x: 0, y: 0 });
  const [initialCropRect, setInitialCropRect] = useState<CropRect | null>(null);

  // Loaded HTMLImageElement cache
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);

  // Load and render image when source or filters change
  useEffect(() => {
    if (!currentImage) return;

    let isCancelled = false;

    const render = async () => {
      try {
        const img = await loadImageElement(currentImage.src);
        if (isCancelled) return;
        loadedImageRef.current = img;

        const renderedCanvas = await processImageToCanvas(
          img,
          filters,
          transform,
          cropRect,
          watermark
        );

        if (isCancelled || !mainCanvasRef.current) return;
        const target = mainCanvasRef.current;
        target.width = renderedCanvas.width;
        target.height = renderedCanvas.height;
        const ctx = target.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, target.width, target.height);
          ctx.drawImage(renderedCanvas, 0, 0);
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
      }
    };

    render();

    return () => {
      isCancelled = true;
    };
  }, [currentImage, filters, transform, cropRect, watermark, isCompareActive]);

  // Center & Fit image on first load of a new image
  useEffect(() => {
    if (currentImage) {
      onFitToScreen();
    }
  }, [currentImage?.id]);

  // Mouse wheel zoom centered at cursor position
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
    const newZoom = Math.min(32, Math.max(0.05, zoomScale * zoomFactor));

    // Keep point under cursor stationary
    const newPanX = mouseX - (mouseX - panOffset.x) * (newZoom / zoomScale);
    const newPanY = mouseY - (mouseY - panOffset.y) * (newZoom / zoomScale);

    onZoomChange(newZoom);
    onPanChange({ x: newPanX, y: newPanY });
  }, [zoomScale, panOffset, onZoomChange, onPanChange]);

  // Mouse Down
  const handleMouseDown = (e: React.MouseEvent) => {
    // Left click or middle click
    if (e.button === 0 || e.button === 1) {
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
    if (isLoupeActive && mainCanvasRef.current) {
      const canvas = mainCanvasRef.current;
      const mouseX = e.clientX - containerRect.left;
      const mouseY = e.clientY - containerRect.top;

      // Calculate canvas pixel coordinates
      const imgX = (mouseX - panOffset.x) / zoomScale;
      const imgY = (mouseY - panOffset.y) / zoomScale;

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
  const handleMouseUp = () => {
    setIsDragging(false);
    setIsDraggingSplit(false);
    setCropHandle(null);
  };

  // Double Click toggles between Fit to Screen and 100% Zoom
  const handleDoubleClick = () => {
    if (Math.abs(zoomScale - 1) < 0.1) {
      onFitToScreen();
    } else {
      onZoomChange(1.0);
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
      className={`relative w-full h-full overflow-hidden select-none cursor-grab active:cursor-grabbing checkerboard-bg flex items-center justify-center`}
    >
      {/* Primary Canvas Container with GPU Transform */}
      <div
        style={{
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
          transformOrigin: '0 0',
          transition: isDragging ? 'none' : 'transform 50ms ease-out',
        }}
        className="absolute top-0 left-0 shadow-2xl pointer-events-none"
      >
        {/* Main Rendered Image */}
        <canvas
          ref={mainCanvasRef}
          className="block max-w-none"
          style={{ imageRendering: zoomScale > 3 ? 'pixelated' : 'auto' }}
        />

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

      {/* Split Comparison Divider Line */}
      {isCompareActive && (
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

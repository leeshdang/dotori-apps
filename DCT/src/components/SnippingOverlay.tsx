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

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Check, X, Crop } from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language, Rect } from '../types';
import { copyCanvasToClipboard } from '../utils/exportUtils';

interface SnippingOverlayProps {
  lang: Language;
  sourceImage: string;
  imageWidth: number;
  imageHeight: number;
  onComplete: (croppedDataUrl: string, width: number, height: number) => void;
  onCancel: () => void;
}

export const SnippingOverlay: React.FC<SnippingOverlayProps> = ({
  lang,
  sourceImage,
  imageWidth,
  imageHeight,
  onComplete,
  onCancel,
}) => {
  const t = translations[lang] || translations.ko;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentPos, setCurrentPos] = useState<{ x: number; y: number } | null>(null);
  const [selection, setSelection] = useState<Rect | null>(null);

  const handleConfirmCrop = useCallback(() => {
    if (!selection || !containerRef.current || selection.width < 5 || selection.height < 5) return;

    const img = new Image();
    img.onload = () => {
      // Calculate scaling between container and natural image dimensions
      const containerRect = containerRef.current!.getBoundingClientRect();
      const scaleX = img.naturalWidth / containerRect.width;
      const scaleY = img.naturalHeight / containerRect.height;

      const cropX = Math.max(0, Math.round(selection.x * scaleX));
      const cropY = Math.max(0, Math.round(selection.y * scaleY));
      const cropW = Math.min(img.naturalWidth - cropX, Math.round(selection.width * scaleX));
      const cropH = Math.min(img.naturalHeight - cropY, Math.round(selection.height * scaleY));

      if (cropW <= 0 || cropH <= 0) return;

      const canvas = document.createElement('canvas');
      canvas.width = cropW;
      canvas.height = cropH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      const croppedDataUrl = canvas.toDataURL('image/png');

      // Immediately copy to OS system clipboard
      copyCanvasToClipboard(canvas);

      onComplete(croppedDataUrl, cropW, cropH);
    };
    img.src = sourceImage;
  }, [selection, sourceImage, onComplete]);

  // Keydown listener for ESC to cancel or ENTER to confirm
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      } else if (e.key === 'Enter' && selection && selection.width > 5 && selection.height > 5) {
        handleConfirmCrop();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection, onCancel, handleConfirmCrop]);

  const getContainerCoords = (e: React.MouseEvent) => {
    if (!containerRef.current) return { x: e.clientX, y: e.clientY };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only left click
    if (e.button !== 0) return;

    // Do not start new drag if clicking on buttons or interactive widgets
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('.snip-interactive')) {
      return;
    }

    const coords = getContainerCoords(e);
    setIsDragging(true);
    setStartPos(coords);
    setCurrentPos(coords);
    setSelection(null);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const coords = getContainerCoords(e);
    setCurrentPos(coords);

    if (isDragging && startPos) {
      const x = Math.min(startPos.x, coords.x);
      const y = Math.min(startPos.y, coords.y);
      const width = Math.abs(coords.x - startPos.x);
      const height = Math.abs(coords.y - startPos.y);

      setSelection({ x, y, width, height });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="fixed inset-0 z-50 overflow-hidden cursor-crosshair select-none bg-black/60 backdrop-blur-[2px]"
      style={{
        backgroundImage: `url(${sourceImage})`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Top Banner Guide */}
      <div 
        onMouseDown={(e) => e.stopPropagation()}
        className="snip-interactive absolute top-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-2xl bg-[#12131D]/90 backdrop-blur-xl border border-white/20 text-xs text-white shadow-2xl flex items-center gap-3 z-10"
      >
        <Crop className="w-4 h-4 text-pink-400" />
        <span>{t.snipInstructions}</span>
        <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] text-gray-300 font-mono">
          Enter = 확정 / ESC = {t.cancelCrop}
        </span>
      </div>

      {/* Dimmed Dark Overlay Outside Selection */}
      {selection && selection.width > 0 && selection.height > 0 && (
        <>
          {/* SVG Clip Path Mask */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <mask id="snip-mask">
                <rect width="100%" height="100%" fill="white" />
                <rect
                  x={selection.x}
                  y={selection.y}
                  width={selection.width}
                  height={selection.height}
                  fill="black"
                />
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="rgba(0, 0, 0, 0.55)" mask="url(#snip-mask)" />
          </svg>

          {/* Active Selection Box */}
          <div
            onDoubleClick={(e) => {
              e.stopPropagation();
              handleConfirmCrop();
            }}
            className="absolute border-2 border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.5)]"
            style={{
              left: `${selection.x}px`,
              top: `${selection.y}px`,
              width: `${selection.width}px`,
              height: `${selection.height}px`,
            }}
            title="더블 클릭하여 캡처 확정"
          >
            {/* Dimensions Badge */}
            <div className="absolute -top-7 left-0 px-2 py-0.5 rounded-md bg-black/80 border border-white/20 text-[11px] font-mono font-bold text-white whitespace-nowrap shadow-md pointer-events-none">
              {Math.round(selection.width)} × {Math.round(selection.height)} px
            </div>

            {/* Corner Handles */}
            <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-pink-500 rounded-sm pointer-events-none" />
            <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-pink-500 rounded-sm pointer-events-none" />
            <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-pink-500 rounded-sm pointer-events-none" />
            <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-pink-500 rounded-sm pointer-events-none" />
          </div>

          {/* Floating Action Bar Below Selection */}
          {!isDragging && selection.width > 15 && selection.height > 15 && (
            <div
              onMouseDown={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="snip-interactive absolute flex items-center gap-1.5 p-1 rounded-xl bg-[#12131D]/95 border border-white/20 shadow-2xl backdrop-blur-xl z-20 pointer-events-auto"
              style={{
                left: `${Math.min(window.innerWidth - 180, Math.max(10, selection.x + selection.width - 160))}px`,
                top: `${selection.y + selection.height + 10 > window.innerHeight - 50 ? Math.max(10, selection.y - 45) : selection.y + selection.height + 10}px`,
              }}
            >
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  handleConfirmCrop();
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition cursor-pointer"
                title={t.snipCapture}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.snipCapture}</span>
              </button>
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onCancel();
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-gray-300 text-xs font-medium transition cursor-pointer"
                title={t.cancelCrop}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Magnifier / Loupe when hovering */}
      {currentPos && !selection && (
        <div
          className="absolute pointer-events-none w-20 h-20 rounded-full border-2 border-white/40 shadow-2xl overflow-hidden bg-black/40 z-20 flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${currentPos.x + 30}px`,
            top: `${currentPos.y + 30}px`,
          }}
        >
          <div className="w-full h-full relative flex items-center justify-center">
            <div className="w-px h-full bg-pink-500/80 absolute" />
            <div className="w-full h-px bg-pink-500/80 absolute" />
            <span className="absolute bottom-1 px-1 rounded bg-black/70 text-[9px] font-mono text-white">
              {Math.round(currentPos.x)}, {Math.round(currentPos.y)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

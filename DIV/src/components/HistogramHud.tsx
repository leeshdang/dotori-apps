/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { useEffect, useState } from 'react';
import { BarChart2, X } from 'lucide-react';
import { ImageItem, HistogramData, FilterSettings, TransformSettings, CropRect } from '../types/image';
import { calculateHistogram, loadImageElement, processImageToCanvas } from '../utils/imageProcessing';

interface HistogramHudProps {
  currentImage: ImageItem | null;
  filters: FilterSettings;
  transform: TransformSettings;
  cropRect: CropRect | null;
  theme?: 'dotori' | 'fresh-white';
  onClose: () => void;
}

export const HistogramHud: React.FC<HistogramHudProps> = ({
  currentImage,
  filters,
  transform,
  cropRect,
  theme = 'fresh-white',
  onClose,
}) => {
  const isLight = theme === 'fresh-white';
  const [histogram, setHistogram] = useState<HistogramData | null>(null);
  const [activeChannel, setActiveChannel] = useState<'all' | 'r' | 'g' | 'b'>('all');

  useEffect(() => {
    if (!currentImage) return;
    let isCancelled = false;

    const compute = async () => {
      try {
        const img = await loadImageElement(currentImage.src);
        if (isCancelled) return;

        const hasEdits =
          transform.rotation !== 0 ||
          transform.flipH ||
          transform.flipV ||
          Boolean(cropRect) ||
          filters.brightness !== 0 ||
          filters.exposure !== 0 ||
          filters.contrast !== 0 ||
          filters.saturation !== 0 ||
          filters.temperature !== 0 ||
          filters.vignette !== 0 ||
          filters.blur !== 0 ||
          filters.grayscale ||
          filters.sepia ||
          filters.invert;

        if (hasEdits) {
          const edited = await processImageToCanvas(img, filters, transform, cropRect);
          if (isCancelled) return;
          setHistogram(calculateHistogram(edited));
        } else {
          const canvas = document.createElement('canvas');
          canvas.width = Math.min(400, img.naturalWidth || img.width);
          canvas.height = Math.min(300, img.naturalHeight || img.height);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            if (!isCancelled) {
              setHistogram(calculateHistogram(canvas));
            }
          }
        }
      } catch (err) {
        console.error('Failed to calculate histogram', err);
      }
    };

    compute();
    return () => {
      isCancelled = true;
    };
  }, [currentImage?.src, filters, transform, cropRect]);

  if (!currentImage) return null;

  return (
    <div
      className={`fixed top-14 right-4 z-40 w-72 rounded-xl border shadow-2xl backdrop-blur-md p-3 select-none ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/60'
          : 'bg-neutral-900/95 border-neutral-700 text-neutral-100'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <BarChart2 className="w-3.5 h-3.5 text-blue-500" />
          <span className="text-xs font-bold">RGB 히스토그램</span>
        </div>
        <div className="flex items-center gap-1">
          <div
            className={`flex items-center gap-0.5 p-0.5 rounded text-[10px] ${
              isLight ? 'bg-slate-100' : 'bg-neutral-800'
            }`}
          >
            {(['all', 'r', 'g', 'b'] as const).map((ch) => (
              <button
                key={ch}
                onClick={() => setActiveChannel(ch)}
                className={`px-1.5 py-0.5 rounded cursor-pointer font-medium ${
                  activeChannel === ch
                    ? ch === 'r'
                      ? 'bg-red-500/20 text-red-500'
                      : ch === 'g'
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : ch === 'b'
                          ? 'bg-blue-500/20 text-blue-500'
                          : isLight
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'bg-neutral-700 text-white'
                    : isLight
                      ? 'text-slate-500 hover:text-slate-800'
                      : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {ch === 'all' ? 'RGB' : ch.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            onClick={onClose}
            title="히스토그램 닫기"
            className={`p-1 rounded cursor-pointer ${
              isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-neutral-800 text-neutral-400'
            }`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div
        className={`rounded-lg border p-2 h-28 flex items-end overflow-hidden ${
          isLight ? 'bg-slate-950 border-slate-200' : 'bg-neutral-950 border-neutral-800'
        }`}
      >
        {histogram ? (
          <svg className="w-full h-full" viewBox="0 0 256 100" preserveAspectRatio="none">
            {(activeChannel === 'all' || activeChannel === 'r') && (
              <path
                d={`M 0 100 ${histogram.r.map((v, i) => `L ${i} ${100 - (v / histogram.maxBin) * 95}`).join(' ')} L 256 100 Z`}
                fill="rgba(239, 68, 68, 0.35)"
                stroke="#ef4444"
                strokeWidth="0.9"
              />
            )}
            {(activeChannel === 'all' || activeChannel === 'g') && (
              <path
                d={`M 0 100 ${histogram.g.map((v, i) => `L ${i} ${100 - (v / histogram.maxBin) * 95}`).join(' ')} L 256 100 Z`}
                fill="rgba(34, 197, 94, 0.3)"
                stroke="#22c55e"
                strokeWidth="0.9"
              />
            )}
            {(activeChannel === 'all' || activeChannel === 'b') && (
              <path
                d={`M 0 100 ${histogram.b.map((v, i) => `L ${i} ${100 - (v / histogram.maxBin) * 95}`).join(' ')} L 256 100 Z`}
                fill="rgba(59, 130, 246, 0.35)"
                stroke="#3b82f6"
                strokeWidth="0.9"
              />
            )}
          </svg>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400 text-[10px]">
            히스토그램 계산 중...
          </div>
        )}
      </div>

      <div className={`mt-1.5 flex items-center justify-between text-[10px] ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
        <span>어두움 (Shadows)</span>
        <span>중간톤</span>
        <span>밝음 (Highlights)</span>
      </div>
    </div>
  );
};

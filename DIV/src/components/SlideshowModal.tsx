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

import React, { useState, useEffect, useRef } from 'react';
import { ImageItem, SlideshowTransition } from '../types/image';
import { 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Shuffle, 
  Repeat, 
  SlidersHorizontal,
  Clock
} from 'lucide-react';

interface SlideshowModalProps {
  images: ImageItem[];
  startIndex: number;
  onClose: () => void;
}

export const SlideshowModal: React.FC<SlideshowModalProps> = ({
  images,
  startIndex,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [intervalSec, setIntervalSec] = useState(3);
  const [transition, setTransition] = useState<SlideshowTransition>('fade');
  const [isLoop, setIsLoop] = useState(true);
  const [isShuffle, setIsShuffle] = useState(false);
  
  // Progress countdown for visual feedback
  const [progress, setProgress] = useState(0);

  // Auto-hide controls HUD
  const [showHud, setShowHud] = useState(true);
  const hudTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetHudTimer = () => {
    setShowHud(true);
    if (hudTimeoutRef.current) clearTimeout(hudTimeoutRef.current);
    hudTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowHud(false);
    }, 3000);
  };

  const handleNext = () => {
    if (images.length === 0) return;
    if (isShuffle) {
      const nextIdx = Math.floor(Math.random() * images.length);
      setCurrentIndex(nextIdx);
    } else {
      if (currentIndex + 1 < images.length) {
        setCurrentIndex(currentIndex + 1);
      } else if (isLoop) {
        setCurrentIndex(0);
      } else {
        setIsPlaying(false);
      }
    }
    setProgress(0);
  };

  const handlePrevious = () => {
    if (images.length === 0) return;
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else if (isLoop) {
      setCurrentIndex(images.length - 1);
    }
    setProgress(0);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      resetHudTimer();
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' || e.key === 'k') {
        setIsPlaying((prev) => !prev);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isLoop, isShuffle, images.length]);

  // Slideshow timer
  useEffect(() => {
    if (!isPlaying) return;

    const tickMs = 50;
    const totalMs = intervalSec * 1000;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += tickMs;
      setProgress((elapsed / totalMs) * 100);

      if (elapsed >= totalMs) {
        handleNext();
        elapsed = 0;
      }
    }, tickMs);

    return () => clearInterval(timer);
  }, [isPlaying, intervalSec, currentIndex, isLoop, isShuffle, images.length]);

  const currentImage = images[currentIndex];

  return (
    <div
      onMouseMove={resetHudTimer}
      className="fixed inset-0 z-50 bg-black flex items-center justify-center select-none overflow-hidden"
    >
      {/* Current Slide Image with Transition Effect */}
      {currentImage && (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          <img
            key={currentImage.id}
            src={currentImage.src}
            alt={currentImage.name}
            referrerPolicy="no-referrer"
            className={`max-w-full max-h-full object-contain pointer-events-none transition-all duration-700 ease-out ${
              transition === 'fade'
                ? 'animate-in fade-in'
                : transition === 'zoom'
                ? 'animate-in zoom-in-95 scale-105 duration-1000'
                : transition === 'slide'
                ? 'animate-in slide-in-from-right-12'
                : ''
            }`}
          />
        </div>
      )}

      {/* Top Bar (ESC hint & title) */}
      <div
        className={`absolute top-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-300 ${
          showHud ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2 text-white">
          <span className="font-semibold text-sm drop-shadow">{currentImage?.name}</span>
          <span className="text-white/60 text-xs">
            ({currentIndex + 1} / {images.length})
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-full bg-black/60 hover:bg-neutral-800 text-white cursor-pointer transition-colors"
          title="슬라이드쇼 종료 (ESC)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Floating Bottom HUD Controls */}
      <div
        className={`absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-neutral-900/90 border border-neutral-700/80 backdrop-blur-xl shadow-2xl text-neutral-200 text-xs transition-all duration-300 ${
          showHud ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {/* Shuffle */}
        <button
          onClick={() => setIsShuffle(!isShuffle)}
          title={`랜덤 재생: ${isShuffle ? 'ON' : 'OFF'}`}
          className={`p-2 rounded-lg cursor-pointer ${
            isShuffle ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-400'
          }`}
        >
          <Shuffle className="w-4 h-4" />
        </button>

        {/* Previous */}
        <button
          onClick={handlePrevious}
          title="이전 사진 (Left Arrow)"
          className="p-2 rounded-lg hover:bg-neutral-800 text-neutral-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Play / Pause with Circular Progress Ring */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          title={isPlaying ? '일시정지 (Space)' : '재생 (Space)'}
          className="relative w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center cursor-pointer shadow-lg transition-transform active:scale-95"
        >
          {isPlaying && (
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="2.5"
              />
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeDasharray="100"
                strokeDashoffset={100 - progress}
                strokeLinecap="round"
              />
            </svg>
          )}
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        {/* Next */}
        <button
          onClick={handleNext}
          title="다음 사진 (Right Arrow)"
          className="p-2 rounded-lg hover:bg-neutral-800 text-neutral-300 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Loop */}
        <button
          onClick={() => setIsLoop(!isLoop)}
          title={`반복 재생: ${isLoop ? 'ON' : 'OFF'}`}
          className={`p-2 rounded-lg cursor-pointer ${
            isLoop ? 'bg-blue-600 text-white' : 'hover:bg-neutral-800 text-neutral-400'
          }`}
        >
          <Repeat className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-neutral-700 mx-1" />

        {/* Interval Selector */}
        <div className="flex items-center gap-1.5 text-neutral-400">
          <Clock className="w-3.5 h-3.5" />
          <select
            value={intervalSec}
            onChange={(e) => setIntervalSec(Number(e.target.value))}
            className="bg-neutral-800 border border-neutral-700 rounded px-1.5 py-1 text-[11px] text-neutral-200 cursor-pointer"
          >
            <option value={1}>1초</option>
            <option value={2}>2초</option>
            <option value={3}>3초</option>
            <option value={5}>5초</option>
            <option value={10}>10초</option>
          </select>
        </div>

        {/* Transition Style */}
        <div className="flex items-center gap-1.5 text-neutral-400">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <select
            value={transition}
            onChange={(e) => setTransition(e.target.value as SlideshowTransition)}
            className="bg-neutral-800 border border-neutral-700 rounded px-1.5 py-1 text-[11px] text-neutral-200 cursor-pointer"
          >
            <option value="fade">페이드 (Fade)</option>
            <option value="zoom">켄 번스 (Zoom)</option>
            <option value="slide">슬라이드 (Slide)</option>
            <option value="none">즉시 전환</option>
          </select>
        </div>
      </div>
    </div>
  );
};

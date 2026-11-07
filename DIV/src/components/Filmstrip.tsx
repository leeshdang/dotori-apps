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

import React, { useRef } from 'react';
import { ImageItem } from '../types/image';
import { X, Plus, ChevronUp, ChevronDown } from 'lucide-react';

interface FilmstripProps {
  images: ImageItem[];
  currentIndex: number;
  onSelectImage: (index: number) => void;
  onRemoveImage: (index: number) => void;
  onAddFiles: (files: FileList | null) => void;
  isVisible: boolean;
  onToggleVisibility: () => void;
}

export const Filmstrip: React.FC<FilmstripProps> = ({
  images,
  currentIndex,
  onSelectImage,
  onRemoveImage,
  onAddFiles,
  isVisible,
  onToggleVisibility,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (!isVisible) {
    return (
      <div className="w-full h-6 bg-neutral-900 border-t border-neutral-800 flex items-center justify-between px-3 z-20 select-none">
        <span className="text-[11px] text-neutral-400">폴더 목록 ({images.length}개)</span>
        <button
          onClick={onToggleVisibility}
          title="섬네일 보기 (올리기)"
          className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-blue-400 hover:text-blue-300 transition-colors cursor-pointer text-[11px] font-medium"
        >
          <ChevronUp className="w-3.5 h-3.5" />
          <span>섬네일 보기</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-24 bg-neutral-900/95 mica-backdrop border-t border-neutral-800 flex flex-col z-20 select-none">
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => onAddFiles(e.target.files)}
        multiple
        accept="image/*,.heic,.avif"
        className="hidden"
      />

      {/* Top Header of Filmstrip */}
      <div className="h-6 px-3 flex items-center justify-between text-[11px] text-neutral-400 border-b border-neutral-800/60">
        <div className="flex items-center gap-2">
          <span className="font-medium text-neutral-300">폴더 목록 ({images.length}개)</span>
          <span className="text-neutral-600">·</span>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-0.5 text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>파일 추가</span>
          </button>
        </div>

        <button
          onClick={onToggleVisibility}
          title="섬네일 목록 내리기 (숨기기)"
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer text-[11px]"
        >
          <span>내리기</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Horizontal Thumbnails Carousel */}
      <div
        ref={scrollContainerRef}
        className="flex-1 px-2 py-1 flex items-center gap-2 overflow-x-auto scrollbar-none"
      >
        {images.map((img, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={img.id}
              onClick={() => onSelectImage(idx)}
              className={`group relative h-12 w-16 shrink-0 rounded cursor-pointer overflow-hidden border transition-all ${
                isActive
                  ? 'border-blue-500 ring-2 ring-blue-500/30 scale-105 shadow-md'
                  : 'border-neutral-700/80 hover:border-neutral-500 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img.src}
                alt={img.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {/* Format Badge */}
              <span className="absolute bottom-0.5 left-0.5 px-1 py-0.2 text-[8px] font-mono bg-black/70 text-white rounded">
                {img.format}
              </span>

              {/* Delete button on hover */}
              {images.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveImage(idx);
                  }}
                  title="목록에서 제거"
                  className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-black/80 hover:bg-red-600 text-white rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

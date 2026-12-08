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

import React, { useState } from 'react';
import {
  FolderHeart,
  Play,
  Download,
  Trash2,
  Sparkles,
  Share2,
  Film,
  Image,
  Clock,
  HardDrive,
  ExternalLink,
  X,
  FileCheck2,
} from 'lucide-react';
import { RecordedItem } from '../types';
import {
  formatBytes,
  formatDuration,
  downloadMediaItem,
} from '../utils/storage';

interface MediaLibraryProps {
  items: RecordedItem[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onOpenGifConverter: (item: RecordedItem) => void;
}

export const MediaLibrary: React.FC<MediaLibraryProps> = ({
  items,
  onDeleteItem,
  onClearAll,
  onOpenGifConverter,
}) => {
  const [activePreview, setActivePreview] = useState<RecordedItem | null>(null);

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FolderHeart className="w-5 h-5 text-pink-400" />
            <h2 className="text-lg font-bold text-white">녹화 보관함 및 GIF 변환</h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-pink-500/20 text-pink-300 border border-pink-500/30">
              {items.length}개 파일 저장됨
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            기기 내 안전한 로컬 저장소에 저장된 녹화물 목록입니다. 100% 로컬 처리로 외부 유출이 없습니다.
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={onClearAll}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>전체 비우기</span>
          </button>
        )}
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="p-12 rounded-3xl glass-panel text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mb-4">
            <Film className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-gray-200 mb-1">저장된 녹화물이 없습니다</h3>
          <p className="text-xs text-gray-400 max-w-sm mb-4">
            녹화 스튜디오에서 화면을 녹화하거나 3초 원클릭 움짤을 추출해보세요.
          </p>
        </div>
      ) : (
        /* Media Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl glass-card overflow-hidden border border-white/10 hover:border-pink-500/40 transition-all flex flex-col group"
            >
              {/* Media Preview Thumbnail / Player */}
              <div
                onClick={() => setActivePreview(item)}
                className="relative aspect-video bg-black/60 flex items-center justify-center cursor-pointer overflow-hidden group-hover:opacity-95"
              >
                {item.type === 'gif' ? (
                  <img src={item.url} alt={item.title} className="w-full h-full object-contain" />
                ) : (
                  <video src={item.url} className="w-full h-full object-contain pointer-events-none" />
                )}

                {/* Type Badge */}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold font-mono text-white bg-black/70 backdrop-blur-md border border-white/10 flex items-center gap-1">
                  {item.type === 'gif' ? (
                    <>
                      <Image className="w-3 h-3 text-pink-400" />
                      <span>GIF 움짤</span>
                    </>
                  ) : (
                    <>
                      <Film className="w-3 h-3 text-indigo-400" />
                      <span>{item.codec.includes('mp4') ? 'MP4' : 'WebM'}</span>
                    </>
                  )}
                </div>

                {/* Play hover button */}
                <div className="absolute inset-0 m-auto w-10 h-10 rounded-full bg-pink-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                  <Play className="w-5 h-5 ml-0.5 fill-current" />
                </div>

                {/* Duration Badge */}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-mono text-white bg-black/70 backdrop-blur-md">
                  {formatDuration(item.duration)}
                </div>
              </div>

              {/* Content Info */}
              <div className="p-3.5 flex flex-col gap-2.5 flex-1 justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white truncate" title={item.title}>
                    {item.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-1 font-mono">
                    <span>{item.resolution}</span>
                    <span>•</span>
                    <span>{item.fps}fps</span>
                    <span>•</span>
                    <span>{formatBytes(item.sizeBytes)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-white/5">
                  <div className="flex items-center gap-1">
                    {/* Convert to GIF button (if video) */}
                    {item.type === 'video' && (
                      <button
                        onClick={() => onOpenGifConverter(item)}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30 transition flex items-center gap-1 cursor-pointer"
                        title="이 영상에서 움짤(GIF) 추출하기"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                        <span>GIF 추출</span>
                      </button>
                    )}

                    {/* Download */}
                    <button
                      onClick={() => downloadMediaItem(item)}
                      className="p-1.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
                      title="기기에 다운로드"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1.5 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                    title="삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Media Player Modal */}
      {activePreview && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="relative w-full max-w-3xl rounded-3xl overflow-hidden glass-panel border border-white/15 p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-pink-400" />
                <h3 className="text-sm font-bold text-white truncate max-w-sm">
                  {activePreview.title}
                </h3>
              </div>
              <button
                onClick={() => setActivePreview(null)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black flex items-center justify-center">
              {activePreview.type === 'gif' ? (
                <img
                  src={activePreview.url}
                  alt={activePreview.title}
                  className="w-full h-full object-contain"
                />
              ) : (
                <video
                  src={activePreview.url}
                  controls
                  autoPlay
                  playsInline
                  onLoadedMetadata={(e) => {
                    const video = e.currentTarget;
                    if (!isFinite(video.duration) || video.duration <= 1) {
                      video.currentTime = 1e101;
                      video.ontimeupdate = () => {
                        video.ontimeupdate = null;
                        video.currentTime = 0;
                      };
                    }
                  }}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="text-xs text-gray-400 font-mono">
                {activePreview.resolution} • {activePreview.fps} FPS • {formatBytes(activePreview.sizeBytes)}
              </div>
              <div className="flex items-center gap-2">
                {activePreview.type === 'video' && (
                  <button
                    onClick={() => {
                      const itm = activePreview;
                      setActivePreview(null);
                      onOpenGifConverter(itm);
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/40 hover:bg-pink-500/30 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>움짤(GIF)로 변환</span>
                  </button>
                )}
                <button
                  onClick={() => downloadMediaItem(activePreview)}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-md hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>다운로드</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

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

import React from 'react';
import {
  Smile,
  Plus,
  Trash2,
  Sparkles,
  Move,
  RotateCw,
  Maximize2,
} from 'lucide-react';
import { StickerOverlay } from '../../types';

interface StickersPanelProps {
  stickers: StickerOverlay[];
  currentTime: number;
  duration: number;
  selectedStickerId: string | null;
  onSelectSticker: (id: string | null) => void;
  onAddSticker: (sticker: StickerOverlay) => void;
  onUpdateSticker: (id: string, updates: Partial<StickerOverlay>) => void;
  onDeleteSticker: (id: string) => void;
}

export const StickersPanel: React.FC<StickersPanelProps> = ({
  stickers,
  currentTime,
  duration,
  selectedStickerId,
  onSelectSticker,
  onAddSticker,
  onUpdateSticker,
  onDeleteSticker,
}) => {
  const emojiList = ['🔥', '✨', '☕️', '⚡️', '📦', '💡', '🌰', '💬', '🎬', '❤️', '⭐️', '🎉', '🎧', '🚀', '💯', '👑'];
  const badgeList = ['POV', 'SUBSCRIBE', 'VIRAL', 'NEW!', '100%', 'OMG', 'BEST', 'LIKE ❤️'];

  const activeSticker = stickers.find((s) => s.id === selectedStickerId) || stickers[0] || null;

  const handleAddEmoji = (emoji: string) => {
    const newId = `sticker_${Date.now()}`;
    const start = Math.max(0, currentTime);
    const end = Math.min(duration || 10, start + 3);

    const newSticker: StickerOverlay = {
      id: newId,
      name: emoji,
      type: 'emoji',
      content: emoji,
      posX: 50,
      posY: 30,
      scale: 1.2,
      rotation: 0,
      startTime: Number(start.toFixed(1)),
      endTime: Number(end.toFixed(1)),
      animation: 'pulse',
    };

    onAddSticker(newSticker);
    onSelectSticker(newId);
  };

  const handleAddBadge = (badge: string) => {
    const newId = `badge_${Date.now()}`;
    const start = Math.max(0, currentTime);
    const end = Math.min(duration || 10, start + 3);

    const newSticker: StickerOverlay = {
      id: newId,
      name: badge,
      type: 'badge',
      content: badge,
      posX: 50,
      posY: 25,
      scale: 1.0,
      rotation: 0,
      startTime: Number(start.toFixed(1)),
      endTime: Number(end.toFixed(1)),
      animation: 'bounce',
    };

    onAddSticker(newSticker);
    onSelectSticker(newId);
  };

  return (
    <div className="space-y-6 text-sm text-gray-200">
      {/* 1. Emojis Quick Picker */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
        <span className="font-bold text-xs text-gray-300 flex items-center gap-1.5">
          <Smile className="w-4 h-4 text-pink-400" />
          숏폼 트렌드 이모지 스티커
        </span>
        <div className="grid grid-cols-8 gap-2">
          {emojiList.map((em) => (
            <button
              key={em}
              onClick={() => handleAddEmoji(em)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 hover:scale-125 transition text-2xl flex items-center justify-center cursor-pointer"
            >
              {em}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Viral Badges Quick Picker */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
        <span className="font-bold text-xs text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          트렌드 숏폼 배지 스티커
        </span>
        <div className="grid grid-cols-4 gap-2">
          {badgeList.map((b) => (
            <button
              key={b}
              onClick={() => handleAddBadge(b)}
              className="px-2.5 py-2 rounded-xl bg-gradient-to-r from-pink-500/20 to-indigo-500/20 hover:from-pink-500/30 hover:to-indigo-500/30 border border-white/15 text-xs font-black text-white hover:scale-105 transition cursor-pointer"
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Selected Sticker Detail Controls */}
      {activeSticker ? (
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-pink-400 flex items-center gap-1.5">
              <span>선택된 스티커 ({activeSticker.content}) 설정</span>
            </span>
            <button
              onClick={() => onDeleteSticker(activeSticker.id)}
              className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Scale */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>크기 조절</span>
                <span>{activeSticker.scale}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={activeSticker.scale}
                onChange={(e) => onUpdateSticker(activeSticker.id, { scale: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Rotation */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>회전 각도</span>
                <span>{activeSticker.rotation}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={activeSticker.rotation}
                onChange={(e) => onUpdateSticker(activeSticker.id, { rotation: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          {/* Animation Selector */}
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400">스티커 애니메이션</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['pulse', 'bounce', 'spin', 'float'] as const).map((anim) => (
                <button
                  key={anim}
                  onClick={() => onUpdateSticker(activeSticker.id, { animation: anim })}
                  className={`py-1.5 px-2 rounded-xl border text-xs capitalize transition ${
                    activeSticker.animation === anim
                      ? 'bg-pink-500/20 border-pink-500 text-white font-bold'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {anim}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-gray-400 bg-black/30 p-2.5 rounded-xl">
            💡 화면 미리보기 캔버스에서 마우스/터치로 드래그하면 원하는 위치로 즉시 이동할 수 있습니다!
          </p>
        </div>
      ) : null}
    </div>
  );
};

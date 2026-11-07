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
  Scissors,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Volume2,
  Gauge,
  Smartphone,
  Square,
  Monitor,
  Upload,
  Video,
} from 'lucide-react';
import { VideoClip, AspectRatioType } from '../../types';

interface EditPanelProps {
  clip: VideoClip | null;
  aspectRatio: AspectRatioType;
  duration: number;
  onUpdateClip: (updates: Partial<VideoClip>) => void;
  onSetAspectRatio: (ratio: AspectRatioType) => void;
  onUploadVideo: (file: File) => void;
  onOpenQuickRecord: () => void;
}

export const EditPanel: React.FC<EditPanelProps> = ({
  clip,
  aspectRatio,
  duration,
  onUpdateClip,
  onSetAspectRatio,
  onUploadVideo,
  onOpenQuickRecord,
}) => {
  const aspectRatios: { id: AspectRatioType; label: string; icon: React.ComponentType<{ className?: string }>; desc: string }[] = [
    { id: '9:16', label: '9:16 숏폼', icon: Smartphone, desc: 'TikTok, Reels, Shorts' },
    { id: '1:1', label: '1:1 피드', icon: Square, desc: 'Instagram 정방형' },
    { id: '16:9', label: '16:9 와이드', icon: Monitor, desc: 'YouTube 일반' },
    { id: '4:5', label: '4:5 포트레이트', icon: Smartphone, desc: 'FB/Insta 피드' },
  ];

  const speedPresets = [
    { value: 0.25, label: '0.25x 슬로우' },
    { value: 0.5, label: '0.5x 슬로우' },
    { value: 1.0, label: '1.0x 일반' },
    { value: 1.5, label: '1.5x 패스트' },
    { value: 2.0, label: '2.0x 2배속' },
    { value: 3.0, label: '3.0x 타임랩스' },
  ];

  return (
    <div className="space-y-6 text-sm text-gray-200">
      {/* 1. Video Source Upload or Change */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-gray-200 flex items-center gap-2">
            <Video className="w-4 h-4 text-pink-400" />
            비디오 소스
          </span>
          <span className="text-xs text-gray-400 truncate max-w-[150px]">
            {clip ? clip.name : '선택된 영상 없음'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center justify-center gap-2 px-3 py-2.5 bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/30 text-pink-300 font-semibold rounded-xl cursor-pointer transition text-xs">
            <Upload className="w-4 h-4" />
            <span>새 영상 파일</span>
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadVideo(file);
              }}
            />
          </label>

          <button
            onClick={onOpenQuickRecord}
            className="flex items-center justify-center gap-2 px-3 py-2.5 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-semibold rounded-xl cursor-pointer transition text-xs"
          >
            <Video className="w-4 h-4" />
            <span>즉석 카메라 촬영</span>
          </button>
        </div>
      </div>

      {/* 2. Aspect Ratio Selector */}
      <div className="space-y-2.5">
        <label className="block text-xs font-semibold text-gray-400">화면 비율 (SNS 플랫폼 규격)</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {aspectRatios.map((ar) => {
            const Icon = ar.icon;
            const isSelected = aspectRatio === ar.id;
            return (
              <button
                key={ar.id}
                onClick={() => onSetAspectRatio(ar.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition text-center ${
                  isSelected
                    ? 'bg-pink-500/20 border-pink-500/50 text-white shadow-lg shadow-pink-500/20'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-pink-400' : 'text-gray-400'}`} />
                <span className="text-xs font-bold">{ar.label}</span>
                <span className="text-[10px] text-gray-400 mt-0.5">{ar.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Trim Section */}
      {clip && (
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold flex items-center gap-1.5 text-xs text-gray-300">
              <Scissors className="w-3.5 h-3.5 text-pink-400" />
              영상 구간 자르기 (트리밍)
            </span>
            <span className="text-xs font-mono text-pink-400">
              {clip.trimStart.toFixed(1)}s ~ {clip.trimEnd.toFixed(1)}s (총 {(clip.trimEnd - clip.trimStart).toFixed(1)}초)
            </span>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>시작 지점</span>
                <span>{clip.trimStart.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min="0"
                max={Math.max(0, clip.trimEnd - 0.5)}
                step="0.1"
                value={clip.trimStart}
                onChange={(e) => onUpdateClip({ trimStart: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>종료 지점</span>
                <span>{clip.trimEnd.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={clip.trimStart + 0.5}
                max={duration || 10}
                step="0.1"
                value={clip.trimEnd}
                onChange={(e) => onUpdateClip({ trimEnd: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. Speed & Rotation Controls */}
      {clip && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Speed Presets */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-indigo-400" />
              재생 속도 (슬로모션 / 타임랩스)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {speedPresets.map((sp) => (
                <button
                  key={sp.value}
                  onClick={() => onUpdateClip({ speed: sp.value })}
                  className={`py-1.5 px-2 rounded-xl text-xs font-medium border transition ${
                    clip.speed === sp.value
                      ? 'bg-indigo-600 text-white border-indigo-400 font-bold'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rotation & Flip */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
              회전 및 반전
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateClip({ rotation: (clip.rotation + 90) % 360 })}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium transition"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>90° 회전</span>
              </button>

              <button
                onClick={() => onUpdateClip({ flipH: !clip.flipH })}
                className={`py-2 px-3 border rounded-xl text-xs font-medium transition ${
                  clip.flipH ? 'bg-pink-500/30 border-pink-500 text-pink-300' : 'bg-white/5 border-white/10 text-gray-300'
                }`}
                title="좌우 반전"
              >
                <FlipHorizontal className="w-4 h-4" />
              </button>

              <button
                onClick={() => onUpdateClip({ flipV: !clip.flipV })}
                className={`py-2 px-3 border rounded-xl text-xs font-medium transition ${
                  clip.flipV ? 'bg-pink-500/30 border-pink-500 text-pink-300' : 'bg-white/5 border-white/10 text-gray-300'
                }`}
                title="상하 반전"
              >
                <FlipVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Clip Volume */}
      {clip && (
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-sky-400" />
              영상 원본 음량
            </span>
            <span className="font-mono text-gray-400">{Math.round(clip.volume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={clip.volume}
            onChange={(e) => onUpdateClip({ volume: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      )}
    </div>
  );
};

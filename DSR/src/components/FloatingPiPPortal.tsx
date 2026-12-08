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

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  CircleDot,
  Square,
  Pause,
  Play,
  Sparkles,
  Clock,
  Radio,
  ExternalLink,
  Ratio,
  Maximize2,
} from 'lucide-react';
import { formatDuration } from '../utils/storage';
import { CropConfig, CropPreset } from '../types';

interface FloatingPiPPortalProps {
  pipWindow: Window;
  isRecording: boolean;
  isPaused: boolean;
  elapsedSeconds: number;
  actualFps: number;
  screenStream: MediaStream | null;
  cropConfig: CropConfig;
  onUpdateCrop: (config: CropConfig) => void;
  onStart: () => void;
  onPauseResume: () => void;
  onStop: () => void;
  onQuickGif: () => void;
  onClose: () => void;
}

export const FloatingPiPPortal: React.FC<FloatingPiPPortalProps> = ({
  pipWindow,
  isRecording,
  isPaused,
  elapsedSeconds,
  actualFps,
  screenStream,
  cropConfig,
  onUpdateCrop,
  onStart,
  onPauseResume,
  onStop,
  onQuickGif,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && screenStream) {
      videoRef.current.srcObject = screenStream;
      videoRef.current.play().catch(() => {});
    }
  }, [screenStream]);

  const applyPreset = (preset: CropPreset) => {
    if (preset === '16:9') {
      const width = 0.8;
      const height = (width * 9) / 16;
      onUpdateCrop({ enabled: true, x: (1 - width) / 2, y: (1 - height) / 2, width, height, preset: '16:9' });
    } else if (preset === '9:16') {
      const height = 0.85;
      const width = (height * 9) / 16;
      onUpdateCrop({ enabled: true, x: (1 - width) / 2, y: (1 - height) / 2, width, height, preset: '9:16' });
    } else if (preset === '1:1') {
      const size = 0.6;
      onUpdateCrop({ enabled: true, x: (1 - size) / 2, y: (1 - size) / 2, width: size, height: size, preset: '1:1' });
    } else {
      onUpdateCrop({ enabled: false, x: 0, y: 0, width: 1, height: 1, preset: 'free' });
    }
  };

  return createPortal(
    <div className="flex flex-col h-full justify-between p-2 select-none text-white text-xs font-sans">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse" />
          <span className="font-bold text-gray-100 text-[11px]">DSR 항상 위 플로팅</span>
          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
            isRecording
              ? isPaused
                ? 'bg-yellow-500/20 text-yellow-300'
                : 'bg-red-500 text-white animate-pulse'
              : 'bg-emerald-500/20 text-emerald-300'
          }`}>
            {isRecording ? (isPaused ? 'PAUSED' : 'REC') : '대기중'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Timer */}
          <div className="flex items-center gap-1 font-mono text-gray-300 text-[10px]">
            <Clock className="w-3 h-3 text-pink-400" />
            <span>{formatDuration(elapsedSeconds)}</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white cursor-pointer"
            title="플로팅 창 닫기 (메인 창으로 복귀)"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Mini Live Preview */}
      <div className="relative my-1.5 aspect-video w-full rounded-lg bg-black/80 overflow-hidden border border-white/10 flex items-center justify-center">
        {screenStream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-contain pointer-events-none"
          />
        ) : (
          <span className="text-[10px] text-gray-500">화면 대기중</span>
        )}

        {/* Crop outline indicator */}
        {cropConfig.enabled && (
          <div
            className="absolute border border-pink-500 bg-pink-500/15 pointer-events-none"
            style={{
              left: `${cropConfig.x * 100}%`,
              top: `${cropConfig.y * 100}%`,
              width: `${cropConfig.width * 100}%`,
              height: `${cropConfig.height * 100}%`,
            }}
          />
        )}

        <div className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/70 text-[9px] font-mono text-emerald-400">
          {actualFps} fps
        </div>
      </div>

      {/* Quick Aspect Presets */}
      <div className="flex items-center justify-between gap-1 pb-1">
        <span className="text-[9px] text-gray-400">비율:</span>
        <button
          onClick={() => applyPreset('16:9')}
          className={`px-1.5 py-0.5 rounded text-[9px] font-medium cursor-pointer ${
            cropConfig.preset === '16:9' ? 'bg-pink-500 text-white font-bold' : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          16:9 와이드
        </button>
        <button
          onClick={() => applyPreset('9:16')}
          className={`px-1.5 py-0.5 rounded text-[9px] font-medium cursor-pointer ${
            cropConfig.preset === '9:16' ? 'bg-pink-500 text-white font-bold' : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          9:16 세로형
        </button>
        <button
          onClick={() => applyPreset('1:1')}
          className={`px-1.5 py-0.5 rounded text-[9px] font-medium cursor-pointer ${
            cropConfig.preset === '1:1' ? 'bg-pink-500 text-white font-bold' : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          1:1 움짤
        </button>
        <button
          onClick={() => applyPreset('free')}
          className={`px-1.5 py-0.5 rounded text-[9px] font-medium cursor-pointer ${
            !cropConfig.enabled ? 'bg-indigo-500 text-white font-bold' : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          전체
        </button>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
        {!isRecording ? (
          <>
            <button
              onClick={onStart}
              className="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-90 font-bold text-[11px] text-white flex items-center justify-center gap-1 shadow-sm cursor-pointer"
            >
              <CircleDot className="w-3.5 h-3.5" />
              <span>녹화 시작</span>
            </button>
            <button
              onClick={onQuickGif}
              className="px-2.5 py-1.5 rounded-lg bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/30 text-pink-300 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-pink-400" />
              <span>3초 GIF</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onPauseResume}
              className={`flex-1 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                isPaused
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300'
              }`}
            >
              {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              <span>{isPaused ? '재개' : '일시정지'}</span>
            </button>
            <button
              onClick={onStop}
              className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>종료 및 저장</span>
            </button>
          </>
        )}
      </div>
    </div>,
    pipWindow.document.body
  );
};

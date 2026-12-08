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
  Square,
  Pause,
  Play,
  Sparkles,
  Clock,
  Radio,
} from 'lucide-react';
import { formatDuration } from '../utils/storage';

interface FloatingRecorderBarProps {
  isRecording: boolean;
  isPaused: boolean;
  elapsedSeconds: number;
  actualFps: number;
  onPauseResume: () => void;
  onStop: () => void;
  onQuickGif: () => void;
  isProcessingGif: boolean;
}

export const FloatingRecorderBar: React.FC<FloatingRecorderBarProps> = ({
  isRecording,
  isPaused,
  elapsedSeconds,
  actualFps,
  onPauseResume,
  onStop,
  onQuickGif,
  isProcessingGif,
}) => {
  if (!isRecording) return null;

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 bg-[#12131f]/95 backdrop-blur-2xl border border-white/20 rounded-full px-4 py-2.5 shadow-2xl flex items-center gap-3 text-white animate-in slide-in-from-bottom-5 duration-200">
      {/* Blinking REC indicator */}
      <div className="flex items-center gap-1.5 pl-1">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
        <span className="text-[11px] font-bold tracking-wider text-red-400">
          {isPaused ? 'PAUSED' : 'REC'}
        </span>
      </div>

      {/* Clock */}
      <div className="flex items-center gap-1 text-xs font-mono font-bold text-gray-200 border-l border-white/10 pl-3">
        <Clock className="w-3.5 h-3.5 text-pink-400" />
        <span>{formatDuration(elapsedSeconds)}</span>
      </div>

      {/* FPS */}
      <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-emerald-400 border-l border-white/10 pl-3">
        <Radio className="w-3 h-3" />
        <span>{actualFps} fps</span>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1.5 border-l border-white/10 pl-2">
        <button
          onClick={onPauseResume}
          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-gray-200 transition cursor-pointer"
          title={isPaused ? '녹화 재개' : '일시정지'}
        >
          {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
        </button>

        <button
          onClick={onQuickGif}
          disabled={isProcessingGif}
          className="px-2.5 py-1 rounded-full bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 text-[11px] font-bold border border-pink-500/30 transition flex items-center gap-1 cursor-pointer"
          title="즉시 3초 GIF 추출"
        >
          <Sparkles className="w-3 h-3" />
          <span>3초 GIF</span>
        </button>

        <button
          onClick={onStop}
          className="p-1.5 rounded-full bg-red-600 hover:bg-red-500 text-white transition shadow-md shadow-red-600/30 cursor-pointer ml-0.5"
          title="녹화 종료 및 저장"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
        </button>
      </div>
    </div>
  );
};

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
  Play,
  Pause,
  RotateCcw,
  Scissors,
  SkipBack,
  SkipForward,
  Gauge,
  Repeat,
} from 'lucide-react';
import { VideoClip, SubtitleTrack, AudioTrack } from '../types';

interface TimelineBarProps {
  clip: VideoClip | null;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isLoop: boolean;
  subtitles: SubtitleTrack[];
  audioTracks: AudioTrack[];
  onTogglePlay: () => void;
  onToggleLoop: () => void;
  onSeek: (time: number) => void;
  onSplitClip: () => void;
  onSetSpeed: (speed: number) => void;
}

export const TimelineBar: React.FC<TimelineBarProps> = ({
  clip,
  currentTime,
  duration,
  isPlaying,
  isLoop,
  subtitles,
  audioTracks,
  onTogglePlay,
  onToggleLoop,
  onSeek,
  onSplitClip,
  onSetSpeed,
}) => {
  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) seconds = 0;
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1);
    const sPad = parseFloat(secs) < 10 ? '0' : '';
    return `${mins}:${sPad}${secs}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(clickRatio * duration);
  };

  const speedOptions = [0.5, 1, 1.5, 2];

  return (
    <div className="w-full bg-[#10111a]/95 border-t border-white/10 px-3 py-2.5 sm:px-6 sm:py-3 select-none flex flex-col gap-2">
      {/* Top row: Transport Controls, Timecode, Speed, Actions */}
      <div className="flex items-center justify-between gap-2">
        {/* Play/Pause & Frame Skips */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Step Back 1s */}
          <button
            onClick={() => onSeek(Math.max(0, currentTime - 1))}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
            title="1초 뒤로"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Main Play/Pause */}
          <button
            onClick={onTogglePlay}
            className="p-2 sm:p-2.5 rounded-full bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25 hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />}
          </button>

          {/* Step Forward 1s */}
          <button
            onClick={() => onSeek(Math.min(duration, currentTime + 1))}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
            title="1초 앞으로"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          {/* Time Display */}
          <div className="ml-2 font-mono text-xs sm:text-sm font-semibold text-gray-300">
            <span className="text-pink-400">{formatTime(currentTime)}</span>
            <span className="text-gray-500 mx-1">/</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right: Quick Speed Selector, Loop, Split */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Speed Selector */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-0.5 text-xs">
            {speedOptions.map((sp) => (
              <button
                key={sp}
                onClick={() => onSetSpeed(sp)}
                className={`px-2 py-0.5 rounded-lg font-mono font-medium transition ${
                  clip?.speed === sp
                    ? 'bg-pink-500 text-white font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>

          {/* Loop Toggle */}
          <button
            onClick={onToggleLoop}
            className={`p-1.5 rounded-xl border transition ${
              isLoop
                ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
            }`}
            title="반복 재생"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          {/* Split at Playhead */}
          <button
            onClick={onSplitClip}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-xl text-xs font-medium text-gray-200 transition cursor-pointer"
            title="현재 재생 위치에서 영상 자르기/분할"
          >
            <Scissors className="w-3.5 h-3.5 text-pink-400" />
            <span className="hidden sm:inline">분할</span>
          </button>
        </div>
      </div>

      {/* Interactive Timeline Track */}
      <div
        onClick={handleTimelineClick}
        className="relative w-full h-8 sm:h-9 bg-[#171826] rounded-xl border border-white/10 overflow-hidden cursor-pointer group shadow-inner"
      >
        {/* Waveform / Visual Pattern background */}
        <div className="absolute inset-0 opacity-15 flex items-center justify-around pointer-events-none px-2">
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="w-1 bg-white rounded-full"
              style={{ height: `${20 + (i % 7) * 10}%` }}
            />
          ))}
        </div>

        {/* Video Clip Trim Range Bar */}
        {clip && duration > 0 && (
          <div
            className="absolute top-0 bottom-0 bg-pink-500/20 border-y border-pink-500/40 pointer-events-none"
            style={{
              left: `${(clip.trimStart / duration) * 100}%`,
              width: `${((clip.trimEnd - clip.trimStart) / duration) * 100}%`,
            }}
          />
        )}

        {/* Subtitle Markers on Timeline */}
        {subtitles.map((sub) => {
          if (duration <= 0) return null;
          const leftP = (sub.startTime / duration) * 100;
          const widthP = Math.max(2, ((sub.endTime - sub.startTime) / duration) * 100);
          return (
            <div
              key={sub.id}
              className="absolute top-1 bottom-1 bg-sky-500/40 border border-sky-400/80 rounded px-1 flex items-center overflow-hidden text-[9px] font-medium text-white shadow-sm pointer-events-none"
              style={{ left: `${leftP}%`, width: `${widthP}%` }}
            >
              <span className="truncate">{sub.text}</span>
            </div>
          );
        })}

        {/* Audio Track Markers */}
        {audioTracks.map((au) => {
          if (duration <= 0) return null;
          const leftP = (au.startTime / duration) * 100;
          const widthP = Math.max(3, (au.duration / duration) * 100);
          return (
            <div
              key={au.id}
              className="absolute bottom-0 h-1.5 bg-emerald-400/70 rounded-full"
              style={{ left: `${leftP}%`, width: `${widthP}%` }}
            />
          );
        })}

        {/* Playhead Scrubber */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none z-10 transition-all duration-75"
          style={{ left: `${progressPercent}%` }}
        >
          {/* Playhead Pin */}
          <div className="absolute -top-1 -left-1.5 w-3.5 h-3.5 bg-gradient-to-r from-pink-500 to-indigo-500 rounded-full border-2 border-white shadow-md shadow-pink-500/50" />
        </div>
      </div>
    </div>
  );
};

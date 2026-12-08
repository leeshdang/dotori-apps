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
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Clock,
  Gauge,
  Disc3,
  Bookmark,
} from 'lucide-react';
import { Track } from '../audio/audioEngine';
import { Translations } from '../i18n/translations';

interface PlayerControlsProps {
  t: Translations;
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: 'off' | 'all' | 'one';
  isShuffle: boolean;
  sleepMinutesLeft: number | null;
  loopA: number | null;
  loopB: number | null;
  isLoopActive: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onChangeSpeed: (rate: number) => void;
  onSetSleepTimer: (minutes: number | null) => void;
  onSetLoopA: () => void;
  onSetLoopB: () => void;
  onClearLoop: () => void;
}

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  t,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  playbackRate,
  repeatMode,
  isShuffle,
  sleepMinutesLeft,
  loopA,
  loopB,
  isLoopActive,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onChangeSpeed,
  onSetSleepTimer,
  onSetLoopA,
  onSetLoopB,
  onClearLoop,
}) => {
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showSleepMenu, setShowSleepMenu] = useState(false);

  const formatTime = (sec: number) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
  const sleepOptions = [15, 30, 45, 60, null];

  return (
    <div className="bg-[#0e0f18]/95 backdrop-blur-2xl border-t border-white/10 px-4 sm:px-8 py-3 sm:py-4 select-none">
      {/* 1. Progress Bar */}
      <div className="flex items-center gap-3 mb-2">
        <span className="text-[11px] font-mono text-gray-400 w-10 text-right">
          {formatTime(currentTime)}
        </span>
        <div className="relative flex-1 flex items-center group py-1">
          <input
            type="range"
            min="0"
            max={duration || 100}
            step="0.1"
            value={currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500 group-hover:h-2 transition-all"
            style={{
              background: `linear-gradient(to right, #ec4899 0%, #6366f1 ${progressPercent}%, rgba(255,255,255,0.1) ${progressPercent}%, rgba(255,255,255,0.1) 100%)`,
            }}
          />
          {/* A-B Markers */}
          {loopA !== null && duration > 0 && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-yellow-400 pointer-events-none"
              style={{ left: `${(loopA / duration) * 100}%` }}
              title={`A: ${formatTime(loopA)}`}
            />
          )}
          {loopB !== null && duration > 0 && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-sky-400 pointer-events-none"
              style={{ left: `${(loopB / duration) * 100}%` }}
              title={`B: ${formatTime(loopB)}`}
            />
          )}
        </div>
        <span className="text-[11px] font-mono text-gray-400 w-10">
          {formatTime(duration)}
        </span>
      </div>

      {/* 2. Main Row: Track Info | Controls | Utility Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Track Info */}
        <div className="flex items-center gap-3 min-w-0 max-w-xs sm:max-w-sm">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-black/50 border border-white/10 flex-shrink-0 flex items-center justify-center">
            {currentTrack?.cover ? (
              <img
                src={currentTrack.cover}
                alt="cover"
                className={`w-full h-full object-cover ${
                  isPlaying ? 'animate-[spin_12s_linear_infinite]' : ''
                }`}
              />
            ) : (
              <Disc3
                className={`w-7 h-7 text-gray-500 ${
                  isPlaying ? 'animate-[spin_12s_linear_infinite] text-pink-400' : ''
                }`}
              />
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-white truncate">
              {currentTrack?.title || t.noTrackPlaying}
            </h4>
            <p className="text-[11px] text-gray-400 truncate">
              {currentTrack?.artist || 'Dotori MP3 Player'}
            </p>
          </div>
        </div>

        {/* Center: Playback Controls */}
        <div className="flex items-center gap-3 sm:gap-5">
          {/* Shuffle */}
          <button
            onClick={onToggleShuffle}
            className={`p-2 rounded-xl transition ${
              isShuffle ? 'text-pink-400 bg-pink-500/20' : 'text-gray-400 hover:text-white'
            }`}
            title={isShuffle ? t.shuffleOn : t.shuffleOff}
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {/* Prev */}
          <button
            onClick={onPrev}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white transition active:scale-95"
            title={t.prevTrack}
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          {/* Play/Pause CTA */}
          <button
            onClick={onTogglePlay}
            className="w-12 h-12 rounded-2xl bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-500 hover:from-pink-600 hover:to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-pink-500/30 transition transform hover:scale-105 active:scale-95"
            title={isPlaying ? t.pause : t.play}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </button>

          {/* Next */}
          <button
            onClick={onNext}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white transition active:scale-95"
            title={t.nextTrack}
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          {/* Repeat */}
          <button
            onClick={onToggleRepeat}
            className={`p-2 rounded-xl transition ${
              repeatMode !== 'off' ? 'text-indigo-400 bg-indigo-500/20' : 'text-gray-400 hover:text-white'
            }`}
            title={
              repeatMode === 'one'
                ? t.repeatOne
                : repeatMode === 'all'
                ? t.repeatAll
                : t.repeatOff
            }
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="w-4 h-4" />
            ) : (
              <Repeat className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Right: Volume & Utilities */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Speed Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setShowSpeedMenu(!showSpeedMenu);
                setShowSleepMenu(false);
              }}
              className="px-2 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-mono flex items-center gap-1 border border-white/10"
              title={t.speed}
            >
              <Gauge className="w-3.5 h-3.5 text-indigo-400" />
              <span>{playbackRate}x</span>
            </button>

            {showSpeedMenu && (
              <div className="absolute bottom-10 right-0 z-50 bg-[#12131D] border border-white/15 rounded-2xl shadow-2xl p-1.5 flex flex-col gap-1 w-24">
                {speeds.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      onChangeSpeed(s);
                      setShowSpeedMenu(false);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-mono text-left ${
                      playbackRate === s
                        ? 'bg-pink-500/20 text-pink-300 font-bold'
                        : 'hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sleep Timer */}
          <div className="relative">
            <button
              onClick={() => {
                setShowSleepMenu(!showSleepMenu);
                setShowSpeedMenu(false);
              }}
              className={`p-1.5 rounded-xl border border-white/10 text-xs flex items-center gap-1 transition ${
                sleepMinutesLeft !== null
                  ? 'bg-pink-500/20 text-pink-300 border-pink-500/30'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300'
              }`}
              title={t.sleepTimer}
            >
              <Clock className="w-4 h-4 text-pink-400" />
              {sleepMinutesLeft !== null && (
                <span className="font-mono text-[10px]">{sleepMinutesLeft}m</span>
              )}
            </button>

            {showSleepMenu && (
              <div className="absolute bottom-10 right-0 z-50 bg-[#12131D] border border-white/15 rounded-2xl shadow-2xl p-1.5 flex flex-col gap-1 w-32">
                {sleepOptions.map((opt) => (
                  <button
                    key={opt === null ? 'off' : opt}
                    onClick={() => {
                      onSetSleepTimer(opt);
                      setShowSleepMenu(false);
                    }}
                    className="px-2 py-1 rounded-lg text-xs text-left hover:bg-white/10 text-gray-300"
                  >
                    {opt === null ? t.sleepTimerOff : `${opt} ${t.sleepTimerMinutes}`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* A-B Loop Controls */}
          <div className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-1.5 py-1">
            <button
              onClick={onSetLoopA}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                loopA !== null ? 'bg-yellow-400/20 text-yellow-300' : 'text-gray-400 hover:text-white'
              }`}
              title={t.abRepeatSetA}
            >
              A
            </button>
            <span className="text-[10px] text-gray-500">-</span>
            <button
              onClick={onSetLoopB}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                loopB !== null ? 'bg-sky-400/20 text-sky-300' : 'text-gray-400 hover:text-white'
              }`}
              title={t.abRepeatSetB}
            >
              B
            </button>
            {isLoopActive && (
              <button
                onClick={onClearLoop}
                className="text-[10px] text-red-400 hover:text-red-300 ml-1"
                title={t.abRepeatClear}
              >
                ✕
              </button>
            )}
          </div>

          {/* Volume Control */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={onToggleMute}
              className="text-gray-400 hover:text-white transition"
              title={isMuted ? t.volume : t.mute}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-16 sm:w-20 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

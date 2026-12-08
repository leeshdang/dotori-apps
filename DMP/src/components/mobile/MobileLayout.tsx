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
  Track,
} from '../../audio/audioEngine';
import { Translations, Language } from '../../i18n/translations';
import { Playlist } from '../PlaylistPanel';
import { EqualizerPanel } from '../EqualizerPanel';
import { AudioFxPanel } from '../AudioFxPanel';
import { PlaylistPanel } from '../PlaylistPanel';
import { LyricsViewer } from '../LyricsViewer';
import { Visualizer } from '../Visualizer';
import {
  Menu,
  Monitor,
  Music,
  Sliders,
  SlidersHorizontal,
  ListMusic,
  AlignLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Disc3,
  Clock,
  Gauge,
  Languages,
  Volume2,
  VolumeX,
  Activity,
  FolderPlus,
  Folder,
} from 'lucide-react';

interface MobileLayoutProps {
  t: Translations;
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onToggleMenu: () => void;
  onToggleWideView: () => void;
  playlists: Playlist[];
  activePlaylistId: string;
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
  visMode: 'spectrum' | 'waveform' | 'circular';
  onChangeVisMode: (mode: 'spectrum' | 'waveform' | 'circular') => void;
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
  onSelectPlaylist: (id: string) => void;
  onCreatePlaylist: (name: string) => void;
  onDeletePlaylist: (id: string) => void;
  onAddFiles: () => void;
  onAddFolder: () => void;
  onSelectTrack: (track: Track) => void;
  onRemoveTrack: (trackId: string) => void;
  onEditTrack: (track: Track) => void;
  onExportPlaylists: () => void;
  onImportPlaylists: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTriggerFxUpdate: () => void;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({
  t,
  currentLang,
  onLanguageChange,
  onToggleMenu,
  onToggleWideView,
  playlists,
  activePlaylistId,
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
  visMode,
  onChangeVisMode,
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
  onSelectPlaylist,
  onCreatePlaylist,
  onDeletePlaylist,
  onAddFiles,
  onAddFolder,
  onSelectTrack,
  onRemoveTrack,
  onEditTrack,
  onExportPlaylists,
  onImportPlaylists,
  onTriggerFxUpdate,
}) => {
  type MobileTab = 'player' | 'eq' | 'fx' | 'playlist' | 'lyrics';
  const [mobileTab, setMobileTab] = useState<MobileTab>('player');

  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showSleepMenu, setShowSleepMenu] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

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
    <div className="flex flex-col h-full w-full bg-[#090A10] text-gray-100 select-none overflow-hidden relative">
      {/* 1. Mobile Top Notch Spacing & Header */}
      <div className="pt-6 landscape:pt-2 px-3 pb-2 flex items-center justify-between border-b border-white/10 bg-[#0e0f18]/90 backdrop-blur-xl z-20 shrink-0">
        <div className="flex items-center gap-2">
          {/* Hamburger Menu */}
          <button
            onClick={onToggleMenu}
            className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-200 active:scale-95 transition"
            title={t.tabSettings}
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Master Icon */}
          <div className="w-8 h-8 rounded-lg p-[1.5px] bg-gradient-to-tr from-pink-500 to-indigo-500 shadow-sm shrink-0">
            <div className="w-full h-full rounded-[6px] bg-[#0e0f18] flex items-center justify-center overflow-hidden">
              <img src="./icon.png" alt="Dotori" className="w-5 h-5 object-contain" />
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-sm text-white tracking-tight">Dotori MP3</span>
            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/30">
              DMP
            </span>
          </div>
        </div>

        {/* Right Controls: Direct File Open, Language & Switch to PC Wide View */}
        <div className="flex items-center gap-1.5">
          {/* Direct File Open Button in Header */}
          <button
            onClick={onAddFiles}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/30 rounded-xl text-pink-300 text-xs font-bold active:scale-95 transition"
            title={t.openFiles}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span className="text-[11px]">{t.openFilesShort}</span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-2 py-1 text-xs">
            <Languages className="w-3 h-3 text-indigo-400 mr-1" />
            <select
              value={currentLang}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              aria-label="Language"
              className="bg-transparent text-gray-200 text-[11px] focus:outline-none cursor-pointer"
            >
              <option value="ko" className="bg-[#12131D]">KO (한국어)</option>
              <option value="en" className="bg-[#12131D]">EN (English)</option>
              <option value="ja" className="bg-[#12131D]">JA (日本語)</option>
              <option value="zh" className="bg-[#12131D]">ZH (中文)</option>
            </select>
          </div>

          {/* Wide View Toggle */}
          <button
            onClick={onToggleWideView}
            className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-indigo-300 active:scale-95 transition"
            title={t.wideFrame}
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Main Mobile Tab Views (Scrollable Container, min-h-0 prevents pushing bottom bar) */}
      <div className="flex-1 overflow-y-auto px-3.5 py-2.5 custom-scrollbar flex flex-col min-h-0">
        {/* --- TAB 1: Now Playing (Dedicated Mobile Music Player) --- */}
        {mobileTab === 'player' && (
          <div className="flex-1 flex flex-col landscape:flex-row landscape:items-center landscape:justify-around gap-3 py-1">
            {/* Top/Left Section: Vinyl Disc & Track Info & Quick Add File */}
            <div className="flex flex-col items-center justify-center my-auto landscape:my-0 landscape:max-w-xs">
              <div className="relative w-40 h-40 xs:w-48 xs:h-48 landscape:w-28 landscape:h-28 rounded-full p-1.5 bg-gradient-to-tr from-pink-500 via-indigo-600 to-sky-400 shadow-xl shadow-pink-500/20 flex items-center justify-center shrink-0">
                <div
                  className={`w-full h-full rounded-full bg-[#0a0a0f] border-4 border-neutral-900 shadow-inner flex items-center justify-center overflow-hidden relative ${
                    isPlaying ? 'animate-[spin_18s_linear_infinite]' : ''
                  }`}
                >
                  {/* Vinyl Grooves */}
                  <div className="absolute inset-2 rounded-full border border-white/5 pointer-events-none" />
                  <div className="absolute inset-6 rounded-full border border-white/5 pointer-events-none" />
                  <div className="absolute inset-10 rounded-full border border-white/5 pointer-events-none" />

                  {/* Center Album Art */}
                  <div className="w-16 h-16 xs:w-20 xs:h-20 landscape:w-12 landscape:h-12 rounded-full overflow-hidden border-2 border-pink-500/40 shadow-lg relative flex items-center justify-center bg-black/60">
                    {currentTrack?.cover ? (
                      <img
                        src={currentTrack.cover}
                        alt="Album Art"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Disc3 className="w-8 h-8 xs:w-10 xs:h-10 text-pink-400" />
                    )}
                    <div className="w-3 h-3 rounded-full bg-[#090A10] border border-white/30 absolute" />
                  </div>
                </div>
              </div>

              {/* Track Title & Artist */}
              <div className="text-center w-full px-2 mt-2">
                <h3 className="text-sm xs:text-base font-extrabold text-white truncate max-w-[280px]">
                  {currentTrack?.title || t.noTrackPlaying}
                </h3>
                <p className="text-xs text-pink-300 font-medium truncate mt-0.5">
                  {currentTrack?.artist || 'Dotori MP3 Player'}
                </p>
                <p className="text-[10px] text-gray-500 truncate mt-0.5">
                  {currentTrack?.album || 'High-Resolution Audio'}
                </p>

                {/* Direct File Open & Add Button right in Now Playing */}
                <div className="flex items-center justify-center gap-1.5 mt-2">
                  <button
                    onClick={onAddFiles}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 text-pink-300 text-xs font-semibold shadow-sm active:scale-95 transition"
                    title={t.openFiles}
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>{t.addMusicFiles}</span>
                  </button>
                  <button
                    onClick={onAddFolder}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-medium active:scale-95 transition"
                    title={t.openFolder}
                  >
                    <Folder className="w-3.5 h-3.5" />
                    <span>{t.openFolderShort}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom/Right Section: Controls, Visualizer & Progress */}
            <div className="flex-1 flex flex-col justify-center gap-2.5 max-w-md w-full mx-auto">
              {/* Compact Visualizer with Mode Switcher */}
              <div className="bg-black/40 rounded-2xl p-2 border border-white/5 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] px-1 text-gray-400">
                  <span className="flex items-center gap-1 font-medium">
                    <Activity className="w-3 h-3 text-pink-400" />
                    <span>{t.visualizer}</span>
                  </span>
                  <div className="flex items-center gap-1 text-[10px]">
                    <button
                      onClick={() => onChangeVisMode('spectrum')}
                      className={`px-1.5 py-0.5 rounded transition ${
                        visMode === 'spectrum' ? 'bg-pink-500/30 text-pink-200 font-bold' : 'text-gray-500'
                      }`}
                    >
                      {t.visBar}
                    </button>
                    <button
                      onClick={() => onChangeVisMode('waveform')}
                      className={`px-1.5 py-0.5 rounded transition ${
                        visMode === 'waveform' ? 'bg-pink-500/30 text-pink-200 font-bold' : 'text-gray-500'
                      }`}
                    >
                      {t.visWave}
                    </button>
                    <button
                      onClick={() => onChangeVisMode('circular')}
                      className={`px-1.5 py-0.5 rounded transition ${
                        visMode === 'circular' ? 'bg-pink-500/30 text-pink-200 font-bold' : 'text-gray-500'
                      }`}
                    >
                      {t.visCircle}
                    </button>
                  </div>
                </div>
                <div className="h-12 xs:h-14 overflow-hidden rounded-xl">
                  <Visualizer mode={visMode} isPlaying={isPlaying} />
                </div>
              </div>

              {/* Timeline Progress Bar */}
              <div className="flex flex-col gap-1 px-1">
                <div className="relative flex items-center">
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    step="0.1"
                    value={currentTime}
                    onChange={(e) => onSeek(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500"
                    style={{
                      background: `linear-gradient(to right, #ec4899 0%, #6366f1 ${progressPercent}%, rgba(255,255,255,0.1) ${progressPercent}%, rgba(255,255,255,0.1) 100%)`,
                    }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-gray-400 px-0.5">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Main Playback Control Buttons */}
              <div className="flex items-center justify-between px-2">
                <button
                  onClick={onToggleShuffle}
                  className={`p-2 transition active:scale-95 ${isShuffle ? 'text-pink-400 font-bold' : 'text-gray-400'}`}
                  title={isShuffle ? t.shuffleOn : t.shuffleOff}
                >
                  <Shuffle className="w-4 h-4" />
                </button>

                <button
                  onClick={onPrev}
                  className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-200 active:scale-95 transition"
                  title={t.prevTrack}
                >
                  <SkipBack className="w-5 h-5 fill-current" />
                </button>

                <button
                  onClick={onTogglePlay}
                  className="w-13 h-13 xs:w-14 xs:h-14 rounded-full bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-500 text-white flex items-center justify-center shadow-lg shadow-pink-500/30 active:scale-95 transition"
                  title={isPlaying ? t.pause : t.play}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  onClick={onNext}
                  className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-200 active:scale-95 transition"
                  title={t.nextTrack}
                >
                  <SkipForward className="w-5 h-5 fill-current" />
                </button>

                <button
                  onClick={onToggleRepeat}
                  className={`p-2 transition active:scale-95 ${repeatMode !== 'off' ? 'text-indigo-400 font-bold' : 'text-gray-400'}`}
                  title={repeatMode === 'one' ? t.repeatOne : repeatMode === 'all' ? t.repeatAll : t.repeatOff}
                >
                  {repeatMode === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
                </button>
              </div>

              {/* Auxiliary Quick Tools (Speed, Sleep, Loop, Volume) */}
              <div className="flex items-center justify-between px-2 pt-1 border-t border-white/5 text-xs text-gray-400">
                {/* Speed */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowSpeedMenu(!showSpeedMenu);
                      setShowSleepMenu(false);
                      setShowVolumeSlider(false);
                    }}
                    className="flex items-center gap-1 px-2 py-1 bg-white/5 hover:bg-white/10 rounded-lg font-mono text-[11px] active:scale-95 transition"
                  >
                    <Gauge className="w-3 h-3 text-indigo-400" />
                    <span>{playbackRate}x</span>
                  </button>
                  {showSpeedMenu && (
                    <div className="absolute bottom-8 left-0 z-50 bg-[#12131D] border border-white/15 rounded-xl shadow-2xl p-1 flex flex-col gap-0.5 w-20">
                      {speeds.map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            onChangeSpeed(s);
                            setShowSpeedMenu(false);
                          }}
                          className={`px-2 py-1 text-[11px] font-mono text-left rounded ${
                            playbackRate === s ? 'bg-pink-500/20 text-pink-300 font-bold' : 'text-gray-300'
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
                      setShowVolumeSlider(false);
                    }}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] active:scale-95 transition ${
                      sleepMinutesLeft !== null ? 'bg-pink-500/20 text-pink-300 font-bold' : 'bg-white/5'
                    }`}
                  >
                    <Clock className="w-3 h-3 text-pink-400" />
                    <span>{sleepMinutesLeft !== null ? `${sleepMinutesLeft}m` : t.timer}</span>
                  </button>
                  {showSleepMenu && (
                    <div className="absolute bottom-8 left-0 z-50 bg-[#12131D] border border-white/15 rounded-xl shadow-2xl p-1 flex flex-col gap-0.5 w-28">
                      {sleepOptions.map((opt) => (
                        <button
                          key={opt === null ? 'off' : opt}
                          onClick={() => {
                            onSetSleepTimer(opt);
                            setShowSleepMenu(false);
                          }}
                          className="px-2 py-1 text-[11px] text-left rounded hover:bg-white/10 text-gray-300"
                        >
                          {opt === null ? t.sleepTimerOff : t.timerMinutesLater(opt)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* A-B Loop */}
                <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1 text-[10px]">
                  <button
                    onClick={onSetLoopA}
                    className={`font-bold ${loopA !== null ? 'text-yellow-400' : 'text-gray-400'}`}
                  >
                    A
                  </button>
                  <span>-</span>
                  <button
                    onClick={onSetLoopB}
                    className={`font-bold ${loopB !== null ? 'text-sky-400' : 'text-gray-400'}`}
                  >
                    B
                  </button>
                  {isLoopActive && (
                    <button onClick={onClearLoop} className="text-red-400 ml-1">
                      ✕
                    </button>
                  )}
                </div>

                {/* Volume Button & Popover */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowVolumeSlider(!showVolumeSlider);
                      setShowSpeedMenu(false);
                      setShowSleepMenu(false);
                    }}
                    className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 active:scale-95 transition"
                    title={t.volume}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-3.5 h-3.5 text-red-400" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {showVolumeSlider && (
                    <div className="absolute bottom-8 right-0 z-50 bg-[#12131D] border border-white/15 rounded-xl shadow-2xl p-2.5 flex items-center gap-2 w-36">
                      <button onClick={onToggleMute} className="text-gray-400">
                        {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={isMuted ? 0 : volume}
                        onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                        className="w-full accent-pink-500 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 2: Equalizer --- */}
        {mobileTab === 'eq' && (
          <div className="space-y-4">
            <EqualizerPanel t={t} onUpdate={onTriggerFxUpdate} isMobile={true} />
          </div>
        )}

        {/* --- TAB 3: Audio FX --- */}
        {mobileTab === 'fx' && (
          <div className="space-y-4">
            <AudioFxPanel t={t} onUpdate={onTriggerFxUpdate} isMobile={true} />
          </div>
        )}

        {/* --- TAB 4: Playlist --- */}
        {mobileTab === 'playlist' && (
          <div className="h-full">
            <PlaylistPanel
              t={t}
              playlists={playlists}
              activePlaylistId={activePlaylistId}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onSelectPlaylist={onSelectPlaylist}
              onCreatePlaylist={onCreatePlaylist}
              onDeletePlaylist={onDeletePlaylist}
              onAddFiles={onAddFiles}
              onAddFolder={onAddFolder}
              onSelectTrack={onSelectTrack}
              onRemoveTrack={onRemoveTrack}
              onEditTrack={onEditTrack}
              onExportPlaylists={onExportPlaylists}
              onImportPlaylists={onImportPlaylists}
            />
          </div>
        )}

        {/* --- TAB 5: Lyrics --- */}
        {mobileTab === 'lyrics' && (
          <div className="h-full">
            <LyricsViewer
              track={currentTrack}
              currentTime={currentTime}
              t={t}
              onSeek={onSeek}
            />
          </div>
        )}
      </div>

      {/* 3. Mobile Bottom Navigation Bar (Always fixed at bottom with safe-area insets & shrink-0) */}
      <div className="shrink-0 min-h-[58px] bg-[#0e0f18]/95 backdrop-blur-2xl border-t border-white/10 grid grid-cols-5 items-center px-1 z-30 pb-[max(env(safe-area-inset-bottom,0px),8px)]">
        <button
          onClick={() => setMobileTab('player')}
          className={`flex flex-col items-center justify-center py-1.5 h-full active:scale-95 transition ${
            mobileTab === 'player' ? 'text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Music className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] xs:text-[11px]">{t.tabNowPlayingShort}</span>
        </button>

        <button
          onClick={() => setMobileTab('eq')}
          className={`flex flex-col items-center justify-center py-1.5 h-full active:scale-95 transition ${
            mobileTab === 'eq' ? 'text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Sliders className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] xs:text-[11px]">{t.tabEqShort}</span>
        </button>

        <button
          onClick={() => setMobileTab('fx')}
          className={`flex flex-col items-center justify-center py-1.5 h-full active:scale-95 transition ${
            mobileTab === 'fx' ? 'text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] xs:text-[11px]">{t.tabFxShort}</span>
        </button>

        <button
          onClick={() => setMobileTab('playlist')}
          className={`flex flex-col items-center justify-center py-1.5 h-full active:scale-95 transition ${
            mobileTab === 'playlist' ? 'text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <ListMusic className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] xs:text-[11px]">{t.tabPlaylistShort}</span>
        </button>

        <button
          onClick={() => setMobileTab('lyrics')}
          className={`flex flex-col items-center justify-center py-1.5 h-full active:scale-95 transition ${
            mobileTab === 'lyrics' ? 'text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <AlignLeft className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] xs:text-[11px]">{t.tabLyricsShort}</span>
        </button>
      </div>
    </div>
  );
};

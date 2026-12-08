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

import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Play,
  Square,
  Pause,
  Sparkles,
  Zap,
  Mic,
  Volume2,
  Crop,
  Camera,
  Layers,
  Settings,
  CircleDot,
  Gauge,
  HardDrive,
  Clock,
  Radio,
  FileVideo,
  Info,
  Maximize2,
  Tv,
  RotateCcw,
  Eye,
  EyeOff,
  ShieldCheck,
  Check,
  Ratio,
  Monitor,
  Smartphone,
  MousePointerClick,
  ArrowRight,
} from 'lucide-react';
import {
  RecorderSettings,
  CropConfig,
  CropPreset,
  PipConfig,
  RecordingStats,
  TabType,
} from '../types';
import { formatBytes, formatDuration } from '../utils/storage';

interface RecorderStudioProps {
  theme?: 'dotori' | 'fresh-white';
  captureExcluded?: boolean;
  settings: RecorderSettings;
  cropConfig: CropConfig;
  pipConfig: PipConfig;
  stats: RecordingStats;
  isRecording: boolean;
  isPaused: boolean;
  countdown: number;
  hasScreenStream: boolean;
  screenStream?: MediaStream | null;
  onStartRecording: () => void;
  onPauseResume: () => void;
  onStopRecording: () => void;
  onCaptureQuickGif: () => void;
  onSelectScreen: () => void;
  onUpdateSettings: (settings: RecorderSettings) => void;
  onUpdateCrop: (crop: CropConfig) => void;
  setActiveTab: (tab: TabType) => void;
  isProcessingGif: boolean;
  gifProgress: number;
}

export const RecorderStudio: React.FC<RecorderStudioProps> = ({
  theme = 'fresh-white',
  captureExcluded = false,
  settings,
  cropConfig,
  pipConfig,
  stats,
  isRecording,
  isPaused,
  countdown,
  hasScreenStream,
  screenStream,
  onStartRecording,
  onPauseResume,
  onStopRecording,
  onCaptureQuickGif,
  onSelectScreen,
  onUpdateSettings,
  onUpdateCrop,
  setActiveTab,
  isProcessingGif,
  gifProgress,
}) => {
  const isLight = theme === 'fresh-white';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [previewHidden, setPreviewHidden] = useState(false);

  // In-studio Interactive Crop Drag State
  const [isDragging, setIsDragging] = useState(false);
  const [dragHandle, setDragHandle] = useState<'move' | 'nw' | 'ne' | 'se' | 'sw' | null>(null);
  const startPos = useRef<{ x: number; y: number; crop: CropConfig }>({
    x: 0,
    y: 0,
    crop: cropConfig,
  });

  const trackSurface = screenStream?.getVideoTracks?.()[0]?.getSettings?.().displaySurface;
  const shouldHidePreview = previewHidden || (Boolean(screenStream) && !captureExcluded && (isRecording || trackSurface === 'monitor'));

  // Connect live screen stream to video viewport so projection is immediate
  useEffect(() => {
    if (videoRef.current && screenStream && !shouldHidePreview) {
      videoRef.current.srcObject = screenStream;
      videoRef.current.play().catch(() => {});
    } else if (videoRef.current && shouldHidePreview) {
      videoRef.current.srcObject = null;
    }
  }, [screenStream, shouldHidePreview]);

  // Crop Preset Helper
  const applyPreset = (preset: CropPreset) => {
    if (preset === '16:9') {
      const width = 0.8;
      const height = (width * 9) / 16;
      const x = (1 - width) / 2;
      const y = (1 - height) / 2;
      onUpdateCrop({ enabled: true, x, y, width, height, preset: '16:9' });
    } else if (preset === '9:16') {
      const height = 0.85;
      const width = (height * 9) / 16;
      const x = (1 - width) / 2;
      const y = (1 - height) / 2;
      onUpdateCrop({ enabled: true, x, y, width, height, preset: '9:16' });
    } else if (preset === '1:1') {
      const size = 0.6;
      const x = (1 - size) / 2;
      const y = (1 - size) / 2;
      onUpdateCrop({ enabled: true, x, y, width: size, height: size, preset: '1:1' });
    } else if (preset === '4:3') {
      const width = 0.75;
      const height = (width * 3) / 4;
      const x = (1 - width) / 2;
      const y = (1 - height) / 2;
      onUpdateCrop({ enabled: true, x, y, width, height, preset: '4:3' });
    } else if (preset === '21:9') {
      const width = 0.9;
      const height = (width * 9) / 21;
      const x = (1 - width) / 2;
      const y = (1 - height) / 2;
      onUpdateCrop({ enabled: true, x, y, width, height, preset: '21:9' });
    } else {
      onUpdateCrop({ ...cropConfig, enabled: true, preset: 'free' });
    }
  };

  const resetFullScreen = () => {
    onUpdateCrop({
      enabled: false,
      x: 0,
      y: 0,
      width: 1,
      height: 1,
      preset: 'free',
    });
  };

  // Direct In-Studio Pointer Drag & Resize Handling
  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    handle: 'move' | 'nw' | 'ne' | 'se' | 'sw'
  ) => {
    if (isRecording) return; // Prevent resizing during recording
    e.stopPropagation();
    setIsDragging(true);
    setDragHandle(handle);
    startPos.current = {
      x: e.clientX,
      y: e.clientY,
      crop: { ...cropConfig, enabled: true },
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const dx = (e.clientX - startPos.current.x) / rect.width;
    const dy = (e.clientY - startPos.current.y) / rect.height;
    const init = startPos.current.crop;

    let nx = init.x;
    let ny = init.y;
    let nw = init.width;
    let nh = init.height;

    if (dragHandle === 'move') {
      nx = Math.max(0, Math.min(1 - nw, init.x + dx));
      ny = Math.max(0, Math.min(1 - nh, init.y + dy));
    } else if (dragHandle === 'se') {
      nw = Math.max(0.1, Math.min(1 - nx, init.width + dx));
      nh = Math.max(0.1, Math.min(1 - ny, init.height + dy));
    } else if (dragHandle === 'nw') {
      const right = init.x + init.width;
      const bottom = init.y + init.height;
      nx = Math.max(0, Math.min(right - 0.1, init.x + dx));
      ny = Math.max(0, Math.min(bottom - 0.1, init.y + dy));
      nw = right - nx;
      nh = bottom - ny;
    } else if (dragHandle === 'ne') {
      const bottom = init.y + init.height;
      ny = Math.max(0, Math.min(bottom - 0.1, init.y + dy));
      nw = Math.max(0.1, Math.min(1 - nx, init.width + dx));
      nh = bottom - ny;
    } else if (dragHandle === 'sw') {
      const right = init.x + init.width;
      nx = Math.max(0, Math.min(right - 0.1, init.x + dx));
      nw = right - nx;
      nh = Math.max(0.1, Math.min(1 - ny, init.height + dy));
    }

    onUpdateCrop({
      enabled: true,
      x: nx,
      y: ny,
      width: nw,
      height: nh,
      preset: 'free',
    });
  }, [isDragging, dragHandle, onUpdateCrop]);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      setDragHandle(null);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  }, [isDragging]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 p-4 sm:p-6 max-w-5xl mx-auto">
      {/* Top Quick Status Pill Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border backdrop-blur-xl ${
          isLight
            ? 'bg-white/95 border-slate-200/80 shadow-lg shadow-slate-200/50'
            : 'glass-panel'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Resolution Badge */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
              isLight
                ? 'bg-pink-50 text-pink-700 border-pink-200'
                : 'bg-pink-500/15 text-pink-300 border-pink-500/30'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-pink-500" />
            <span>
              {settings.resolution === '4k'
                ? '4K UHD (2160p)'
                : settings.resolution === '2k'
                ? '2K QHD (1440p)'
                : settings.resolution === '1080p'
                ? 'FHD 1080p'
                : 'HD 720p'}
            </span>
          </div>

          {/* FPS Badge */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
              isLight
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
            }`}
          >
            <Gauge className="w-3.5 h-3.5 text-indigo-500" />
            <span>{settings.fps} FPS {settings.fps >= 120 ? '초고주사율' : '무손실'}</span>
          </div>

          {/* Audio Mode Quick Toggle */}
          <button
            type="button"
            disabled={isRecording}
            onClick={() => {
              const order: Array<RecorderSettings['audioMode']> = ['system', 'mixed', 'mic', 'none'];
              const next = order[(order.indexOf(settings.audioMode) + 1) % order.length];
              onUpdateSettings({ ...settings, audioMode: next });
            }}
            title="클릭하여 오디오 녹음 모드 전환 (시스템 소리 / 시스템+마이크 / 마이크 / 무음)"
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
            }`}
          >
            {settings.audioMode === 'mixed' ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>시스템 + 마이크 동시 믹싱</span>
              </>
            ) : settings.audioMode === 'system' ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                <span>시스템 소리</span>
              </>
            ) : settings.audioMode === 'mic' ? (
              <>
                <Mic className="w-3.5 h-3.5 text-yellow-400" />
                <span>마이크 소리</span>
              </>
            ) : (
              <span className="text-gray-500">소리 끔 (Mute)</span>
            )}
          </button>
        </div>

        {/* Feature quick links */}
        <div className="flex items-center gap-2">
          {/* Live Preview / Anti-Mirror Toggle when screen is active */}
          {screenStream && (
            <button
              onClick={() => setPreviewHidden((v) => !v)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                shouldHidePreview
                  ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30'
                  : isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
              }`}
              title={shouldHidePreview ? '실시간 화면 미리보기 켜기' : '미리보기 숨김 (무한 반사 방지)'}
            >
              {shouldHidePreview ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{shouldHidePreview ? '미리보기 켜기' : '미리보기 숨김'}</span>
            </button>
          )}

          {/* Reselect screen quick button */}
          {screenStream && (
            <button
              onClick={onSelectScreen}
              className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
              }`}
              title="녹화할 화면 또는 창 다시 선택"
            >
              <Tv className="w-3.5 h-3.5 text-pink-500" />
              <span>화면 변경</span>
            </button>
          )}

          {/* Crop Mode Switch: Full vs Region */}
          <button
            onClick={() => {
              if (cropConfig.enabled) {
                resetFullScreen();
              } else {
                applyPreset('free');
              }
            }}
            className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border ${
              cropConfig.enabled
                ? 'bg-pink-500 text-white border-pink-500 shadow-md shadow-pink-500/20'
                : isLight
                ? 'bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200'
                : 'bg-white/5 text-gray-400 hover:text-white border-white/10'
            }`}
            title="화면 위에서 마우스 드래그로 원하는 영역만 선택하여 녹화합니다"
          >
            <Crop className="w-3.5 h-3.5" />
            <span>{cropConfig.enabled ? '영역 드래그 활성' : '영역 드래그'}</span>
          </button>

          {/* PIP shortcut */}
          <button
            onClick={() => setActiveTab('pip')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              pipConfig.enabled
                ? 'bg-purple-500/20 text-purple-500 border border-purple-500/40'
                : isLight
                ? 'bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200'
                : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{pipConfig.enabled ? '웹캠 PIP 켬' : '웹캠 PIP'}</span>
          </button>
        </div>
      </div>

      {/* ⭐ In-Studio Crop Control Bar (Visible when Crop is Enabled) */}
      {cropConfig.enabled && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl border backdrop-blur-xl animate-in fade-in slide-in-from-top-1 duration-150 ${
            isLight
              ? 'bg-pink-50/70 border-pink-200/90 text-slate-800'
              : 'bg-pink-950/20 border-pink-500/30 text-white'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-xs font-bold text-pink-600 flex items-center gap-1 mr-1">
              <Ratio className="w-3.5 h-3.5" />
              <span>영역 비율:</span>
            </span>

            <button
              onClick={() => applyPreset('free')}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium transition cursor-pointer ${
                cropConfig.preset === 'free'
                  ? 'bg-pink-500 text-white shadow-sm'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-gray-300 border border-white/10'
              }`}
            >
              자유 드래그
            </button>

            <button
              onClick={() => applyPreset('16:9')}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium flex items-center gap-1 transition cursor-pointer ${
                cropConfig.preset === '16:9'
                  ? 'bg-pink-500 text-white shadow-sm'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-gray-300 border border-white/10'
              }`}
            >
              <Monitor className="w-3 h-3" />
              16:9 와이드
            </button>

            <button
              onClick={() => applyPreset('9:16')}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium flex items-center gap-1 transition cursor-pointer ${
                cropConfig.preset === '9:16'
                  ? 'bg-pink-500 text-white shadow-sm'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-gray-300 border border-white/10'
              }`}
            >
              <Smartphone className="w-3 h-3" />
              9:16 숏폼
            </button>

            <button
              onClick={() => applyPreset('1:1')}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium transition cursor-pointer ${
                cropConfig.preset === '1:1'
                  ? 'bg-pink-500 text-white shadow-sm'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-gray-300 border border-white/10'
              }`}
            >
              1:1 정사각
            </button>

            <button
              onClick={() => applyPreset('21:9')}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium transition cursor-pointer ${
                cropConfig.preset === '21:9'
                  ? 'bg-pink-500 text-white shadow-sm'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-gray-300 border border-white/10'
              }`}
            >
              21:9 시네마
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-pink-600 font-bold hidden sm:inline">
              크기: {Math.round(cropConfig.width * 100)}% × {Math.round(cropConfig.height * 100)}%
            </span>
            <button
              onClick={resetFullScreen}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-gray-300 border border-white/10'
              }`}
              title="전체 화면 녹화로 초기화"
            >
              <Maximize2 className="w-3 h-3" />
              <span>전체 화면으로 복귀</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Studio Viewport (Live Screen Projection & Interactive Direct Crop Viewfinder) */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={`relative w-full aspect-video rounded-3xl overflow-hidden border shadow-2xl flex items-center justify-center select-none group ${
          screenStream && !shouldHidePreview
            ? 'border-white/15 bg-black/95'
            : isLight
            ? 'border-slate-200/90 bg-white/95 shadow-slate-200/60'
            : 'border-white/15 bg-black/95'
        }`}
      >
        {/* Background Grid Pattern */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: isLight && (!screenStream || shouldHidePreview)
              ? `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.12) 1px, transparent 0)`
              : `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
            backgroundSize: '20px 20px',
          }}
        />

        {/* ⚡ Live Screen Video Stream Projection */}
        {screenStream && shouldHidePreview ? (
          <div className="flex flex-col items-center justify-center text-center p-6 z-10 max-w-lg">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shadow-lg mb-4">
              <ShieldCheck className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className={`text-base sm:text-lg font-bold mb-1.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isRecording ? '화면 녹화가 정상 진행 중입니다' : '화면 연결됨 (무한 반사 방지 모드)'}
            </h3>
            <p className={`text-xs mb-4 leading-relaxed ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
              전체 화면을 공유할 때 창 안에 또 창이 비치는 무한 루프(거울 현상)를 방지하기 위해 미리보기를 일시 숨겼습니다.
              실제 녹화 영상에는 선택한 화면이 선명하게 저장됩니다.
            </p>
            <button
              onClick={() => setPreviewHidden(false)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>미리보기 다시 켜기</span>
            </button>
          </div>
        ) : screenStream ? (
          <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-contain pointer-events-none"
            />

            {/* ⭐ If Crop is Enabled: Interactive Direct Drag Box in Studio! */}
            {cropConfig.enabled ? (
              <>
                {/* Crop dimmed border masks */}
                <div
                  className="absolute left-0 right-0 top-0 bg-black/60 pointer-events-none"
                  style={{ height: `${cropConfig.y * 100}%` }}
                />
                <div
                  className="absolute left-0 right-0 bottom-0 bg-black/60 pointer-events-none"
                  style={{ height: `${(1 - cropConfig.y - cropConfig.height) * 100}%` }}
                />
                <div
                  className="absolute left-0 bg-black/60 pointer-events-none"
                  style={{
                    top: `${cropConfig.y * 100}%`,
                    height: `${cropConfig.height * 100}%`,
                    width: `${cropConfig.x * 100}%`,
                  }}
                />
                <div
                  className="absolute right-0 bg-black/60 pointer-events-none"
                  style={{
                    top: `${cropConfig.y * 100}%`,
                    height: `${cropConfig.height * 100}%`,
                    width: `${(1 - cropConfig.x - cropConfig.width) * 100}%`,
                  }}
                />

                {/* Cropped Active Highlight Boundary with Interactive Pointer Events */}
                <div
                  onPointerDown={(e) => handlePointerDown(e, 'move')}
                  className={`absolute border-2 border-pink-500 bg-pink-500/10 shadow-[0_0_30px_rgba(236,72,153,0.4)] flex items-start justify-between p-2 select-none ${
                    isRecording ? 'cursor-default' : 'cursor-move'
                  }`}
                  style={{
                    left: `${cropConfig.x * 100}%`,
                    top: `${cropConfig.y * 100}%`,
                    width: `${cropConfig.width * 100}%`,
                    height: `${cropConfig.height * 100}%`,
                  }}
                >
                  <span className="px-2 py-0.5 rounded-lg bg-pink-500 text-white text-[10px] font-bold shadow-md pointer-events-none">
                    녹화 영역 ({Math.round(cropConfig.width * 100)}% × {Math.round(cropConfig.height * 100)}%)
                  </span>

                  {!isRecording && (
                    <span className="px-1.5 py-0.5 rounded bg-black/60 text-pink-200 text-[9px] font-medium pointer-events-none hidden sm:inline">
                      드래그하여 위치 이동
                    </span>
                  )}

                  {/* 4 Corner Resize Handles */}
                  {!isRecording && (
                    <>
                      <div
                        className="absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full bg-white border-2 border-pink-500 cursor-nwse-resize shadow-lg hover:scale-125 transition-transform"
                        onPointerDown={(e) => handlePointerDown(e, 'nw')}
                      />
                      <div
                        className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-white border-2 border-pink-500 cursor-nesw-resize shadow-lg hover:scale-125 transition-transform"
                        onPointerDown={(e) => handlePointerDown(e, 'ne')}
                      />
                      <div
                        className="absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-white border-2 border-pink-500 cursor-nwse-resize shadow-lg hover:scale-125 transition-transform"
                        onPointerDown={(e) => handlePointerDown(e, 'se')}
                      />
                      <div
                        className="absolute -bottom-2.5 -left-2.5 w-5 h-5 rounded-full bg-white border-2 border-pink-500 cursor-nesw-resize shadow-lg hover:scale-125 transition-transform"
                        onPointerDown={(e) => handlePointerDown(e, 'sw')}
                      />
                    </>
                  )}
                </div>
              </>
            ) : (
              /* Default Full Screen projection badge */
              <div className="absolute top-16 left-4 z-10 pointer-events-none">
                <span className="px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md text-emerald-400 text-[11px] font-semibold border border-emerald-500/30 flex items-center gap-1.5 shadow-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  전체 화면 실시간 투영 중 (화면 위에서 [영역 드래그]로 영역 선택 가능)
                </span>
              </div>
            )}
          </div>
        ) : (
          /* Empty state prompt if screen stream is not yet initiated */
          <div className="flex flex-col items-center justify-center text-center p-6 z-10 max-w-xl">
            <div
              className={`w-14 h-14 rounded-3xl border flex items-center justify-center shadow-xl mb-3 group-hover:scale-105 transition-transform ${
                isLight
                  ? 'bg-gradient-to-tr from-pink-500/10 to-indigo-500/10 border-pink-200'
                  : 'bg-gradient-to-tr from-pink-500/20 to-indigo-500/20 border-white/15'
              }`}
            >
              <Tv className="w-7 h-7 text-pink-500" />
            </div>
            <h3 className={`text-base sm:text-lg font-bold mb-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              4K 60fps / 120fps 실시간 화면 투영 준비
            </h3>
            <p className={`text-xs mb-4 leading-relaxed ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
              화면 또는 원하는 창을 연결하면 뷰파인더에 <strong>실시간 화면이 즉시 투영</strong>되며,
              화면 위에서 마우스 드래그로 원하는 녹화 영역을 자유롭게 지정할 수 있습니다.
            </p>

            <button
              onClick={onSelectScreen}
              className="px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white shadow-xl shadow-pink-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer mb-5"
            >
              <Tv className="w-4 h-4" />
              <span>녹화할 화면/창 선택하여 실시간 투영 시작</span>
            </button>

            {/* ⭐ 3단계 초보자 원스톱 가이드 바 (Quick Step-by-Step Guide) */}
            <div className={`w-full p-3.5 rounded-2xl border text-left flex flex-col gap-2 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-sm text-slate-700'
                : 'bg-white/5 border-white/10 text-gray-300'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold text-pink-500">
                <MousePointerClick className="w-3.5 h-3.5" />
                <span>처음 사용하시나요? 3단계 빠른 사용 순서</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
                <div className={`p-2 rounded-xl flex items-start gap-2 border ${
                  isLight ? 'bg-pink-50/60 border-pink-100' : 'bg-white/5 border-white/5'
                }`}>
                  <span className="w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                  <div className="leading-snug">
                    <strong className={isLight ? 'text-slate-900' : 'text-white'}>화면/창 선택</strong>
                    <p className="text-[10px] text-gray-400 mt-0.5">위 버튼을 눌러 녹화할 모니터나 앱 창을 지정합니다.</p>
                  </div>
                </div>
                <div className={`p-2 rounded-xl flex items-start gap-2 border ${
                  isLight ? 'bg-indigo-50/60 border-indigo-100' : 'bg-white/5 border-white/5'
                }`}>
                  <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                  <div className="leading-snug">
                    <strong className={isLight ? 'text-slate-900' : 'text-white'}>영역 드래그 지정</strong>
                    <p className="text-[10px] text-gray-400 mt-0.5">화면이 비치면 마우스로 원하는 영역을 직접 사각 드래그합니다.</p>
                  </div>
                </div>
                <div className={`p-2 rounded-xl flex items-start gap-2 border ${
                  isLight ? 'bg-emerald-50/60 border-emerald-100' : 'bg-white/5 border-white/5'
                }`}>
                  <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                  <div className="leading-snug">
                    <strong className={isLight ? 'text-slate-900' : 'text-white'}>녹화 / 3초 움짤 시작</strong>
                    <p className="text-[10px] text-gray-400 mt-0.5">하단의 핑크 버튼을 누르면 카운트다운 후 녹화됩니다.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Status Overlay Top */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
          {/* Recording / Idle Indicator */}
          <div className="flex items-center gap-2">
            {isRecording ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-600/90 text-white font-bold text-xs shadow-lg animate-record-ring">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                <span>REC {isPaused ? '(일시정지)' : '녹화중'}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-gray-300 font-semibold text-xs border border-white/10">
                <span className={`w-2 h-2 rounded-full ${screenStream ? 'bg-emerald-400 animate-pulse' : 'bg-gray-400'}`} />
                <span>{screenStream ? '화면 연결됨 (녹화 대기)' : '대기중'}</span>
              </div>
            )}
          </div>

          {/* Live Metrics HUD */}
          <div className="flex items-center gap-3">
            {/* Timer */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-xs font-mono text-white">
              <Clock className="w-3.5 h-3.5 text-pink-400" />
              <span>{formatDuration(stats.elapsedSeconds)}</span>
            </div>

            {/* Live Size */}
            {isRecording && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-xs font-mono text-gray-300">
                <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
                <span>{formatBytes(stats.estimatedBytes)}</span>
              </div>
            )}

            {/* Live FPS */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-xs font-mono text-emerald-400">
              <Radio className="w-3.5 h-3.5" />
              <span>{stats.actualFps} FPS</span>
            </div>
          </div>
        </div>

        {/* Real-time Audio VU Meter (Bottom Left of Viewport) */}
        {isRecording && settings.audioMode !== 'none' && (
          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/10">
            <Volume2 className="w-3.5 h-3.5 text-pink-400" />
            <div className="w-20 sm:w-28 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-pink-500 transition-all duration-75"
                style={{ width: `${Math.min(100, stats.audioLevel * 1.5)}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-gray-300">{stats.audioLevel}%</span>
          </div>
        )}

        {/* Countdown Overlay Animation (3, 2, 1) + Mandatory Full-Screen Maximize Notice */}
        {countdown > 0 && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-150">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-pink-500/50 mb-4 animate-bounce">
              <span className="text-5xl font-black text-white font-mono">{countdown}</span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-wide mb-1">
              곧 녹화가 시작됩니다...
            </h3>
            <p className="text-xs text-gray-300 font-mono mb-4">
              {countdown}초 후 자동으로 캡처 및 저장이 진행됩니다.
            </p>

            {/* ⭐ Notice when crop area is NOT dragged (Full Screen Recording State) */}
            {!cropConfig.enabled && (
              <div className="mt-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 border-2 border-amber-400/60 text-amber-200 shadow-2xl flex items-center gap-3 max-w-lg text-left animate-pulse">
                <div className="p-2 rounded-xl bg-amber-500/30 text-amber-300 shrink-0">
                  <Maximize2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-white">
                    전체 화면이 녹화되니, 녹화할 화면을 최대화 하세요!
                  </div>
                  <div className="text-[11px] text-amber-300/90 mt-0.5">
                    영역을 지정하지 않아 전체 화면이 녹화됩니다. 특정 영역만 녹화하시려면 상단의 [영역 드래그] 버튼을 누른 후 원하는 사각형을 드래그하세요.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick GIF Generating Spinner Overlay */}
        {isProcessingGif && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-xl animate-spin mb-4">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h4 className="text-base font-bold text-white mb-2">3초 원클릭 움짤(GIF) 변환 중</h4>
            <div className="w-64 h-2.5 rounded-full bg-white/10 overflow-hidden mb-2">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-indigo-500 transition-all duration-150"
                style={{ width: `${gifProgress}%` }}
              />
            </div>
            <span className="text-xs font-mono text-pink-300 font-bold">{gifProgress}% 완료</span>
          </div>
        )}
      </div>

      {/* Control Buttons Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        {!isRecording ? (
          <>
            {/* Primary: Start Screen Recording */}
            <button
              onClick={onStartRecording}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl text-sm font-bold bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-600 text-white shadow-xl shadow-pink-500/25 hover:shadow-pink-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <CircleDot className="w-5 h-5 text-white animate-pulse" />
              <span>화면 지정 및 녹화 시작</span>
            </button>

            {/* ⭐ Key Feature: 3-Second One-Click GIF Mode */}
            <button
              onClick={onCaptureQuickGif}
              disabled={isProcessingGif}
              className={`w-full sm:w-auto px-6 py-4 rounded-2xl text-sm font-bold border shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-pink-50 text-pink-600 border-pink-300 shadow-slate-200/60'
                  : 'bg-[#1d1f30] hover:bg-[#25283f] text-pink-300 border-pink-500/40 hover:shadow-pink-500/15'
              }`}
            >
              <Sparkles className="w-5 h-5 text-pink-500" />
              <span>3초 원클릭 움짤(GIF) 추출</span>
            </button>
          </>
        ) : (
          <>
            {/* Pause / Resume */}
            <button
              onClick={onPauseResume}
              className={`px-6 py-3.5 rounded-2xl text-sm font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                isPaused
                  ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-yellow-500/20 text-amber-500 border-yellow-500/40 hover:bg-yellow-500/30'
              }`}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span>{isPaused ? '계속 녹화 (재개)' : '일시정지'}</span>
            </button>

            {/* Stop & Save */}
            <button
              onClick={onStopRecording}
              className="px-8 py-3.5 rounded-2xl text-sm font-bold bg-red-600 hover:bg-red-500 text-white shadow-xl shadow-red-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>녹화 종료 및 보관함 저장</span>
            </button>
          </>
        )}
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <div
          className={`p-4 rounded-2xl border ${
            isLight ? 'bg-white/95 border-slate-200/80 shadow-sm' : 'glass-card border-white/5'
          }`}
        >
          <div className="flex items-center gap-2 text-pink-500 font-bold text-xs mb-1">
            <Zap className="w-4 h-4" />
            <span>4K 60fps / 120fps 무손실</span>
          </div>
          <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
            하드웨어 가속 미디어 인코더와 무손실 비트레이트로 프레임 드랍과 렉 없는 선명함을 보장합니다.
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border ${
            isLight ? 'bg-white/95 border-slate-200/80 shadow-sm' : 'glass-card border-white/5'
          }`}
        >
          <div className="flex items-center gap-2 text-indigo-500 font-bold text-xs mb-1">
            <Crop className="w-4 h-4" />
            <span>화면 실시간 드래그 지정</span>
          </div>
          <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
            녹화 스튜디오 화면 위에서 마우스로 직접 사각 틀을 드래그하고 조절하여 원하는 부분만 깔끔하게 녹화합니다.
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border ${
            isLight ? 'bg-white/95 border-slate-200/80 shadow-sm' : 'glass-card border-white/5'
          }`}
        >
          <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs mb-1">
            <Camera className="w-4 h-4" />
            <span>둥근 PIP & 실시간 크로마키</span>
          </div>
          <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
            강의 및 게임 방송용으로 웹캠을 동그랗게 띄우고 그린스크린 배경을 실시간으로 투명화합니다.
          </p>
        </div>
      </div>
    </div>
  );
};

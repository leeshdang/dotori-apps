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
  Camera,
  Layers,
  Sparkles,
  Circle,
  Square,
  FlipHorizontal,
  Eye,
  Sliders,
  Palette,
  CheckCircle2,
} from 'lucide-react';
import { PipConfig, PipShape, PipPosition, VideoFilter } from '../types';

interface WebcamPipControlProps {
  pipConfig: PipConfig;
  onUpdatePip: (config: PipConfig) => void;
  onToggleCamera: () => void;
  cameraActive: boolean;
}

export const WebcamPipControl: React.FC<WebcamPipControlProps> = ({
  pipConfig,
  onUpdatePip,
  onToggleCamera,
  cameraActive,
}) => {
  const shapes: { id: PipShape; label: string; icon: React.ReactNode }[] = [
    { id: 'circle', label: '원형 (기본)', icon: <Circle className="w-4 h-4" /> },
    { id: 'rounded', label: '둥근 사각', icon: <Square className="w-4 h-4 rounded-md" /> },
    { id: 'pill', label: '알약형', icon: <Circle className="w-4 h-4 scale-x-125" /> },
    { id: 'square', label: '정사각', icon: <Square className="w-4 h-4" /> },
  ];

  const positions: { id: PipPosition; label: string }[] = [
    { id: 'top-right', label: '우측 상단' },
    { id: 'top-left', label: '좌측 상단' },
    { id: 'bottom-right', label: '우측 하단' },
    { id: 'bottom-left', label: '좌측 하단' },
  ];

  const filters: { id: VideoFilter; label: string; desc: string }[] = [
    { id: 'none', label: '기본 (원본)', desc: '자연스러운 원본 화면' },
    { id: 'bright', label: '뽀샤시 뷰티', desc: '화사하고 밝은 피부톤' },
    { id: 'contrast', label: '선명한 고대비', desc: '또렷하고 선명한 톤' },
    { id: 'warm', label: '따뜻한 웜톤', desc: '감성적인 온화한 색감' },
    { id: 'vintage', label: '빈티지 세피아', desc: '클래식 레트로 감성' },
    { id: 'cyberpunk', label: '사이버펑크 네온', desc: '화려한 미래형 네온' },
    { id: 'grayscale', label: '흑백 모노', desc: '모던한 흑백' },
  ];

  const chromaColors = [
    { label: '그린스크린 (초록)', hex: '#00FF00', bg: 'bg-[#00FF00]' },
    { label: '블루스크린 (파랑)', hex: '#0000FF', bg: 'bg-[#0000FF]' },
    { label: '마젠타 (자주)', hex: '#FF00FF', bg: 'bg-[#FF00FF]' },
    { label: '다크그레이', hex: '#2A2A2A', bg: 'bg-[#2A2A2A]' },
  ];

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-pink-400" />
            <h2 className="text-lg font-bold text-white">웹캠 둥근 오버레이(PIP) & 크로마키</h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              실시간 배경 투명화
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            화면 녹화 중에 전면 웹캠을 둥근 원형으로 띄우고, 크로마키로 초록/파랑 배경을 투명하게 지워 깔끔한 방송 및 강의 영상을 만듭니다.
          </p>
        </div>

        {/* Camera Toggle Button */}
        <button
          onClick={onToggleCamera}
          className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg transition cursor-pointer ${
            cameraActive
              ? 'bg-pink-500 text-white shadow-pink-500/25 ring-2 ring-pink-400/50'
              : 'bg-white/10 hover:bg-white/15 text-gray-200 border border-white/15'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>{cameraActive ? '웹캠 켜짐 (PIP 활성)' : '웹캠 켜기 (시작)'}</span>
        </button>
      </div>

      {/* Main Grid: Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Left Column: Shape, Position, Size, Mirror */}
        <div className="p-4 sm:p-5 rounded-2xl glass-panel space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-pink-400" />
              PIP 모양 및 위치
            </h3>
            <span className="text-[11px] text-gray-400">화면 위 떠 있는 웹캠</span>
          </div>

          {/* Shape Selection */}
          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-2">오버레이 모양</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {shapes.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onUpdatePip({ ...pipConfig, shape: s.id })}
                  className={`py-2 px-3 rounded-xl text-xs font-medium flex flex-col items-center gap-1.5 transition cursor-pointer ${
                    pipConfig.shape === s.id
                      ? 'bg-pink-500/25 text-pink-300 border border-pink-500/50 shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10'
                  }`}
                >
                  {s.icon}
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Position Selection */}
          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-2">화면 위치</label>
            <div className="grid grid-cols-2 gap-2">
              {positions.map((pos) => (
                <button
                  key={pos.id}
                  onClick={() => onUpdatePip({ ...pipConfig, position: pos.id })}
                  className={`py-2 px-3 rounded-xl text-xs font-medium transition cursor-pointer text-center ${
                    pipConfig.position === pos.id
                      ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/50'
                      : 'bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          {/* Size Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-300 mb-1.5">
              <span>PIP 오버레이 크기</span>
              <span className="text-pink-400 font-mono">{pipConfig.size}px</span>
            </div>
            <input
              type="range"
              min="160"
              max="420"
              step="10"
              value={pipConfig.size}
              onChange={(e) => onUpdatePip({ ...pipConfig, size: Number(e.target.value) })}
              className="w-full accent-pink-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500 mt-1">
              <span>소형 (160px)</span>
              <span>기본 (240px)</span>
              <span>대형 (420px)</span>
            </div>
          </div>

          {/* Mirror toggle */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <FlipHorizontal className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-semibold text-gray-200">좌우 반전 (거울 모드)</span>
            </div>
            <button
              onClick={() => onUpdatePip({ ...pipConfig, mirror: !pipConfig.mirror })}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                pipConfig.mirror ? 'bg-pink-500' : 'bg-white/15'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 left-1 ${
                  pipConfig.mirror ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Right Column: Chroma Key & Filters */}
        <div className="p-4 sm:p-5 rounded-2xl glass-panel space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              크로마키 배경 투명화
            </h3>
            <button
              onClick={() =>
                onUpdatePip({
                  ...pipConfig,
                  chromaKey: {
                    ...pipConfig.chromaKey,
                    enabled: !pipConfig.chromaKey.enabled,
                  },
                })
              }
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                pipConfig.chromaKey.enabled
                  ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                  : 'bg-white/5 text-gray-400 border border-white/10'
              }`}
            >
              {pipConfig.chromaKey.enabled ? 'ON (적용중)' : 'OFF (꺼짐)'}
            </button>
          </div>

          {/* Chroma Key Color Presets */}
          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-2">지울 배경 색상 선택</label>
            <div className="grid grid-cols-2 gap-2">
              {chromaColors.map((c) => (
                <button
                  key={c.hex}
                  onClick={() =>
                    onUpdatePip({
                      ...pipConfig,
                      chromaKey: { ...pipConfig.chromaKey, color: c.hex, enabled: true },
                    })
                  }
                  className={`p-2 rounded-xl text-xs font-medium flex items-center gap-2 border transition cursor-pointer ${
                    pipConfig.chromaKey.color.toUpperCase() === c.hex
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-white font-semibold'
                      : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${c.bg} border border-white/30`} />
                  <span className="truncate">{c.label}</span>
                </button>
              ))}
            </div>

            {/* Custom color picker */}
            <div className="flex items-center gap-2 mt-2">
              <Palette className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-[11px] text-gray-400">직접 지정:</span>
              <input
                type="color"
                value={pipConfig.chromaKey.color}
                onChange={(e) =>
                  onUpdatePip({
                    ...pipConfig,
                    chromaKey: { ...pipConfig.chromaKey, color: e.target.value, enabled: true },
                  })
                }
                className="w-7 h-7 rounded-lg bg-transparent cursor-pointer border border-white/20 p-0"
              />
              <span className="text-xs font-mono text-gray-300">{pipConfig.chromaKey.color}</span>
            </div>
          </div>

          {/* Chroma Tolerance Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-300 mb-1.5">
              <span>색상 허용치 (Tolerance)</span>
              <span className="text-emerald-400 font-mono">{pipConfig.chromaKey.tolerance}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              value={pipConfig.chromaKey.tolerance}
              onChange={(e) =>
                onUpdatePip({
                  ...pipConfig,
                  chromaKey: { ...pipConfig.chromaKey, tolerance: Number(e.target.value) },
                })
              }
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Chroma Smoothness Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-300 mb-1.5">
              <span>가장자리 부드러움 (Feather)</span>
              <span className="text-emerald-400 font-mono">{pipConfig.chromaKey.smoothness}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={pipConfig.chromaKey.smoothness}
              onChange={(e) =>
                onUpdatePip({
                  ...pipConfig,
                  chromaKey: { ...pipConfig.chromaKey, smoothness: Number(e.target.value) },
                })
              }
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Real-time Video Filters */}
          <div className="border-t border-white/10 pt-4">
            <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              실시간 카메라 필터
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => onUpdatePip({ ...pipConfig, filter: f.id })}
                  className={`p-2 rounded-xl text-left transition cursor-pointer ${
                    pipConfig.filter === f.id
                      ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40 shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10'
                  }`}
                >
                  <span className="text-xs font-semibold block">{f.label}</span>
                  <span className="text-[10px] text-gray-500 truncate block mt-0.5">{f.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

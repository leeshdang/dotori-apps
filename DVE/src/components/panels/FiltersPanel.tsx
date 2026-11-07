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
  Wand2,
  Sparkles,
  Sliders,
  RotateCcw,
  Flame,
  Tv,
  Film,
  Camera,
} from 'lucide-react';
import { VideoClip, FilterEffectType } from '../../types';

interface FiltersPanelProps {
  clip: VideoClip | null;
  onUpdateClip: (updates: Partial<VideoClip>) => void;
}

export const FiltersPanel: React.FC<FiltersPanelProps> = ({ clip, onUpdateClip }) => {
  if (!clip) {
    return (
      <div className="p-8 text-center text-gray-400 text-sm">
        필터를 적용할 비디오를 먼저 추가해주세요.
      </div>
    );
  }

  const presets: { id: FilterEffectType; name: string; tag: string; icon: string; desc: string }[] = [
    { id: 'none', name: '기본 (Original)', tag: 'Normal', icon: '✨', desc: '효과 없음' },
    { id: 'cyberpunk', name: '사이버펑크 네온', tag: 'Neon', icon: '🌆', desc: '강렬한 마젠타 & 시안' },
    { id: 'retro_vhs', name: '레트로 VHS 캠코더', tag: 'Y2K', icon: '📼', desc: '노스탤직 스캔라인 & 노이즈' },
    { id: 'cinematic', name: '시네마틱 골드', tag: 'Movie', icon: '🎬', desc: '영화 같은 딥 콘트라스트' },
    { id: 'pastel', name: '파스텔 소프트', tag: 'Mood', icon: '🌸', desc: '부드러운 일상 감성 톤' },
    { id: 'bw', name: '모노크롬 흑백', tag: 'B&W', icon: '🎞️', desc: '클래식 흑백 필름' },
    { id: 'vivid', name: '비비드 썸머', tag: 'Vivid', icon: '☀️', desc: '생동감 넘치는 고채도' },
    { id: 'glitch', name: '글리치 웨이브', tag: 'Glitch', icon: '⚡️', desc: '트렌디한 디지털 왜곡' },
    { id: 'film_grain', name: '필름 그레인', tag: 'Grain', icon: '🎥', desc: '입체적인 필름 입자' },
    { id: 'vignette', name: '비네트 포커스', tag: 'Vignette', icon: '🔍', desc: '주변부 음영 집중 효과' },
  ];

  const handleResetFilters = () => {
    onUpdateClip({
      effect: 'none',
      filters: {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        blur: 0,
        warmth: 0,
        exposure: 0,
      },
    });
  };

  const updateFilterValue = (key: keyof VideoClip['filters'], value: number) => {
    onUpdateClip({
      filters: {
        ...clip.filters,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-6 text-sm text-gray-200">
      {/* Header with Reset */}
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-gray-200 flex items-center gap-2">
          <Wand2 className="w-4 h-4 text-pink-400" />
          필터 & 시네마틱 효과
        </h4>
        <button
          onClick={handleResetFilters}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition"
        >
          <RotateCcw className="w-3 h-3" />
          <span>초기화</span>
        </button>
      </div>

      {/* Preset Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {presets.map((p) => {
          const isSelected = clip.effect === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onUpdateClip({ effect: p.id })}
              className={`p-3 rounded-2xl border text-left transition relative overflow-hidden group cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-br from-pink-500/20 to-indigo-500/20 border-pink-500 text-white shadow-lg shadow-pink-500/20'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xl">{p.icon}</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-gray-300">
                  {p.tag}
                </span>
              </div>
              <p className="font-bold text-xs truncate">{p.name}</p>
              <p className="text-[10px] text-gray-400 mt-0.5 truncate">{p.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Fine-tuning Sliders */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
        <h5 className="font-bold text-xs text-gray-300 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
          세부 색감 보정
        </h5>

        {/* Brightness */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>밝기 (Brightness)</span>
            <span className="font-mono text-gray-300">{clip.filters.brightness}%</span>
          </div>
          <input
            type="range"
            min="50"
            max="180"
            value={clip.filters.brightness}
            onChange={(e) => updateFilterValue('brightness', parseInt(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Contrast */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>대비 (Contrast)</span>
            <span className="font-mono text-gray-300">{clip.filters.contrast}%</span>
          </div>
          <input
            type="range"
            min="50"
            max="180"
            value={clip.filters.contrast}
            onChange={(e) => updateFilterValue('contrast', parseInt(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Saturation */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>채도 (Saturation)</span>
            <span className="font-mono text-gray-300">{clip.filters.saturation}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="220"
            value={clip.filters.saturation}
            onChange={(e) => updateFilterValue('saturation', parseInt(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Warmth */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>따뜻함 (Warmth)</span>
            <span className="font-mono text-gray-300">{clip.filters.warmth}</span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            value={clip.filters.warmth}
            onChange={(e) => updateFilterValue('warmth', parseInt(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Blur */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>블러 효과 (Blur)</span>
            <span className="font-mono text-gray-300">{clip.filters.blur}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="15"
            step="0.5"
            value={clip.filters.blur}
            onChange={(e) => updateFilterValue('blur', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

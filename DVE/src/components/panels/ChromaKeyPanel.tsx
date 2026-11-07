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
  Layers,
  Palette,
  Sliders,
  Check,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { VideoClip } from '../../types';

interface ChromaKeyPanelProps {
  clip: VideoClip | null;
  onUpdateClip: (updates: Partial<VideoClip>) => void;
}

export const ChromaKeyPanel: React.FC<ChromaKeyPanelProps> = ({ clip, onUpdateClip }) => {
  if (!clip) {
    return (
      <div className="p-8 text-center text-gray-400 text-sm">
        크로마키를 적용할 비디오를 먼저 추가해주세요.
      </div>
    );
  }

  const chroma = clip.chromaKey || {
    enabled: false,
    color: '#00ff00',
    similarity: 45,
    smoothness: 20,
    bgType: 'color',
    bgColor: '#1e1b4b',
    bgGradient: '',
  };

  const virtualBgPresets = [
    { name: '사이버펑크 룸', color: '#1e1b4b', preview: 'bg-indigo-950' },
    { name: '네온 선셋', color: '#4a044e', preview: 'bg-fuchsia-950' },
    { name: '딥 스페이스', color: '#020617', preview: 'bg-slate-950' },
    { name: '모던 스튜디오', color: '#0f172a', preview: 'bg-zinc-900' },
    { name: '에메랄드 포레스트', color: '#064e3b', preview: 'bg-emerald-950' },
  ];

  const updateChroma = (updates: Partial<typeof chroma>) => {
    onUpdateClip({
      chromaKey: {
        ...chroma,
        ...updates,
      },
    });
  };

  return (
    <div className="space-y-6 text-sm text-gray-200">
      {/* 1. Master Toggle */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
        <div>
          <h4 className="font-bold text-gray-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            그린스크린 (크로마키) 배경 제거
          </h4>
          <p className="text-xs text-gray-400 mt-0.5">
            초록색/파란색 배경을 투명하게 제거하고 가상 배경으로 교체합니다.
          </p>
        </div>

        <button
          onClick={() => updateChroma({ enabled: !chroma.enabled })}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition cursor-pointer ${
            chroma.enabled
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
              : 'bg-white/10 text-gray-400 hover:text-white'
          }`}
        >
          {chroma.enabled ? 'ON (적용 중)' : 'OFF (꺼짐)'}
        </button>
      </div>

      {chroma.enabled && (
        <>
          {/* 2. Key Color & Tolerance */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <h5 className="font-bold text-xs text-gray-300 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-emerald-400" />
              제거할 키 색상 (Key Color)
            </h5>

            <div className="flex items-center gap-3">
              <button
                onClick={() => updateChroma({ color: '#00ff00' })}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
                  chroma.color.toLowerCase() === '#00ff00'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/10 bg-white/5 text-gray-400'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-[#00ff00] border border-white/20" />
                <span>초록색 (Green)</span>
              </button>

              <button
                onClick={() => updateChroma({ color: '#0000ff' })}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
                  chroma.color.toLowerCase() === '#0000ff'
                    ? 'border-blue-400 bg-blue-500/20 text-blue-300'
                    : 'border-white/10 bg-white/5 text-gray-400'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-[#0000ff] border border-white/20" />
                <span>파란색 (Blue)</span>
              </button>

              <div className="flex items-center gap-1.5 ml-auto">
                <input
                  type="color"
                  value={chroma.color}
                  onChange={(e) => updateChroma({ color: e.target.value })}
                  className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono text-gray-300">{chroma.color}</span>
              </div>
            </div>

            {/* Similarity & Threshold */}
            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>색상 일치 허용치 (Similarity)</span>
                  <span className="font-mono text-gray-300">{chroma.similarity}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  value={chroma.similarity}
                  onChange={(e) => updateChroma({ similarity: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>외곽선 부드러움 (Smoothness)</span>
                  <span className="font-mono text-gray-300">{chroma.smoothness}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={chroma.smoothness}
                  onChange={(e) => updateChroma({ smoothness: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* 3. Virtual Background Replacement */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <h5 className="font-bold text-xs text-gray-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              가상 배경 교체 선택
            </h5>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {virtualBgPresets.map((bg) => {
                const isSelected = chroma.bgColor === bg.color;
                return (
                  <button
                    key={bg.color}
                    onClick={() => updateChroma({ bgColor: bg.color })}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition cursor-pointer ${
                      isSelected
                        ? 'border-pink-500 bg-pink-500/20 text-white font-bold'
                        : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <div
                      className="w-5 h-5 rounded-full border border-white/20 shrink-0"
                      style={{ backgroundColor: bg.color }}
                    />
                    <span className="text-xs truncate">{bg.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

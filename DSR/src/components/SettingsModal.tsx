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
  Sliders,
  Zap,
  Gauge,
  Volume2,
  Mic,
  Video,
  Clock,
  Touchpad,
  ShieldCheck,
  Check,
} from 'lucide-react';
import {
  RecorderSettings,
  ResolutionPreset,
  FpsPreset,
  AudioMode,
  VideoCodec,
} from '../types';

interface SettingsModalProps {
  settings: RecorderSettings;
  onUpdateSettings: (settings: RecorderSettings) => void;
  onOpenLegal: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onOpenLegal,
}) => {
  const resolutions: { id: ResolutionPreset; label: string; desc: string; badge?: string }[] = [
    { id: '4k', label: '4K UHD (3840×2160)', desc: '압도적 선명함의 초고화질 무손실', badge: '최고 화질' },
    { id: '2k', label: '2K QHD (2560×1440)', desc: '고해상도 게이밍 모니터 및 태블릿에 최적' },
    { id: '1080p', label: 'FHD (1920×1080)', desc: '고화질 스트리밍 및 영상 제작 권장' },
    { id: '720p', label: 'HD (1280×720)', desc: '저용량 빠른 공유용' },
  ];

  const fpsList: { id: FpsPreset; label: string; desc: string; badge?: string }[] = [
    { id: 120, label: '120 FPS', desc: '120Hz/144Hz 초고주사율 디스플레이 완벽 대응', badge: '초고주사율' },
    { id: 60, label: '60 FPS', desc: '부드럽고 자연스러운 최고 인기 표준', badge: '추천' },
    { id: 30, label: '30 FPS', desc: '일반적인 문서/강의 녹화용' },
  ];

  const audioModes: { id: AudioMode; label: string; desc: string }[] = [
    { id: 'mixed', label: '시스템 소리 + 마이크 동시 녹음', desc: '게임/영상 소리와 내 목소리를 믹싱' },
    { id: 'system', label: '시스템 내부 소리만 녹음', desc: '기기에서 재생되는 소리만 깨끗하게 녹음' },
    { id: 'mic', label: '마이크 소리만 녹음', desc: '외부 내레이션 또는 설명용' },
    { id: 'none', label: '소리 없음 (음소거)', desc: '영상만 무음으로 깔끔하게 녹화' },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-pink-400" />
          <h2 className="text-lg font-bold text-white">화질 및 녹화 상세 품질 설정</h2>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            무손실 하드웨어 가속
          </span>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          기기 성능에 맞춰 해상도, 초고주사율(120fps), 비트레이트, 오디오 믹싱을 자유롭게 조정할 수 있습니다.
        </p>
      </div>

      {/* Grid Settings */}
      <div className="space-y-6">
        {/* 1. Resolution */}
        <div className="p-4 sm:p-5 rounded-2xl glass-panel space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-pink-400" />
              <h3 className="text-sm font-bold text-white">녹화 해상도 (Resolution)</h3>
            </div>
            <span className="text-xs text-pink-400 font-mono font-bold">
              {settings.resolution.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {resolutions.map((r) => (
              <button
                key={r.id}
                onClick={() => onUpdateSettings({ ...settings, resolution: r.id })}
                className={`p-3 rounded-xl text-left border transition cursor-pointer relative ${
                  settings.resolution === r.id
                    ? 'border-pink-500/60 bg-pink-500/15 shadow-md shadow-pink-500/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                {r.badge && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-pink-500 text-white">
                    {r.badge}
                  </span>
                )}
                <span className="text-xs font-bold text-white block">{r.label}</span>
                <span className="text-[11px] text-gray-400 mt-0.5 block">{r.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. FPS Presets */}
        <div className="p-4 sm:p-5 rounded-2xl glass-panel space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">프레임률 (초당 프레임)</h3>
            </div>
            <span className="text-xs text-indigo-400 font-mono font-bold">{settings.fps} FPS</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {fpsList.map((f) => (
              <button
                key={f.id}
                onClick={() => onUpdateSettings({ ...settings, fps: f.id })}
                className={`p-3 rounded-xl text-left border transition cursor-pointer relative ${
                  settings.fps === f.id
                    ? 'border-indigo-500/60 bg-indigo-500/15 shadow-md shadow-indigo-500/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                {f.badge && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-indigo-500 text-white">
                    {f.badge}
                  </span>
                )}
                <span className="text-xs font-bold text-white block">{f.label}</span>
                <span className="text-[11px] text-gray-400 mt-0.5 block">{f.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Bitrate Slider */}
        <div className="p-4 sm:p-5 rounded-2xl glass-panel space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">비디오 비트레이트 (무손실 품질)</h3>
            </div>
            <span className="text-xs text-emerald-400 font-mono font-bold">
              {settings.bitrateMbps} Mbps
            </span>
          </div>

          <div className="pt-2">
            <input
              type="range"
              min="10"
              max="80"
              step="5"
              value={settings.bitrateMbps}
              onChange={(e) =>
                onUpdateSettings({ ...settings, bitrateMbps: Number(e.target.value) })
              }
              className="w-full accent-pink-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-gray-500 mt-1 font-mono">
              <span>표준 (16 Mbps)</span>
              <span>권장 무손실 (50 Mbps)</span>
              <span>4K 120fps 울트라 (80 Mbps)</span>
            </div>
          </div>
        </div>

        {/* 4. Audio Mode & Volumes */}
        <div className="p-4 sm:p-5 rounded-2xl glass-panel space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white">오디오 소스 및 볼륨</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {audioModes.map((am) => (
              <button
                key={am.id}
                onClick={() => onUpdateSettings({ ...settings, audioMode: am.id })}
                className={`p-3 rounded-xl text-left border transition cursor-pointer ${
                  settings.audioMode === am.id
                    ? 'border-purple-500/60 bg-purple-500/15 text-white'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-gray-400'
                }`}
              >
                <span className="text-xs font-bold block text-white">{am.label}</span>
                <span className="text-[11px] text-gray-400 mt-0.5 block">{am.desc}</span>
              </button>
            ))}
          </div>

          {/* Volume Sliders */}
          {settings.audioMode !== 'none' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <div className="flex justify-between text-xs text-gray-300 font-semibold mb-1">
                  <span>시스템 소리 볼륨</span>
                  <span className="text-pink-400 font-mono">
                    {Math.round(settings.systemVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.05"
                  value={settings.systemVolume}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, systemVolume: Number(e.target.value) })
                  }
                  className="w-full accent-pink-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-300 font-semibold mb-1">
                  <span>마이크 소리 볼륨</span>
                  <span className="text-indigo-400 font-mono">
                    {Math.round(settings.micVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.05"
                  value={settings.micVolume}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, micVolume: Number(e.target.value) })
                  }
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* 5. Miscellaneous toggles */}
        <div className="p-4 sm:p-5 rounded-2xl glass-panel space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-white/10 pb-2">
            기타 편의 옵션
          </h3>

          {/* Countdown timer */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-white block">녹화 시작 전 카운트다운</span>
              <span className="text-[11px] text-gray-400">녹화 전 준비할 수 있는 시간입니다</span>
            </div>
            <div className="flex gap-1.5">
              {[0, 3, 5].map((sec) => (
                <button
                  key={sec}
                  onClick={() => onUpdateSettings({ ...settings, countdownSeconds: sec })}
                  className={`px-3 py-1 rounded-xl text-xs font-medium transition cursor-pointer ${
                    settings.countdownSeconds === sec
                      ? 'bg-pink-500 text-white font-bold'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {sec === 0 ? '없음' : `${sec}초`}
                </button>
              ))}
            </div>
          </div>

          {/* Touch Ripples */}
          <div className="flex items-center justify-between pt-2 border-t border-white/5">
            <div>
              <span className="text-xs font-semibold text-white block">터치 및 클릭 시각화</span>
              <span className="text-[11px] text-gray-400">
                화면을 터치하거나 클릭할 때 둥근 네온 물결 효과를 표시합니다
              </span>
            </div>
            <button
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  showTouchRipples: !settings.showTouchRipples,
                })
              }
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.showTouchRipples ? 'bg-pink-500' : 'bg-white/15'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 left-1 ${
                  settings.showTouchRipples ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

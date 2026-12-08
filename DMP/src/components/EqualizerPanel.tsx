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
import { AudioEngine, EQ_FREQUENCIES, EQ_PRESETS, PresetName } from '../audio/audioEngine';
import { Translations } from '../i18n/translations';
import { RotateCcw, Sliders, Volume2 } from 'lucide-react';

interface EqualizerPanelProps {
  t: Translations;
  onUpdate: () => void;
  isMobile?: boolean;
}

export const EqualizerPanel: React.FC<EqualizerPanelProps> = ({ t, onUpdate, isMobile = false }) => {
  const engine = AudioEngine.getInstance();

  const handleToggleEq = () => {
    engine.setEqEnabled(!engine.isEqEnabled);
    onUpdate();
  };

  const handleReset = () => {
    engine.resetEq();
    onUpdate();
  };

  const handlePresetSelect = (preset: PresetName) => {
    engine.setPreset(preset);
    onUpdate();
  };

  const handleBandChange = (index: number, val: number) => {
    engine.setBandGain(index, val);
    onUpdate();
  };

  const handle3BandChange = (type: 'bass' | 'mid' | 'treble', val: number) => {
    const bass = type === 'bass' ? val : engine.bassGain;
    const mid = type === 'mid' ? val : engine.midGain;
    const treble = type === 'treble' ? val : engine.trebleGain;
    engine.set3Band(bass, mid, treble);
    onUpdate();
  };

  const presets: PresetName[] = [
    'normal',
    'bassBoost',
    'rock',
    'pop',
    'jazz',
    'classic',
    'vocalBoost',
    'electronic',
    'acoustic',
    'hipHop',
  ];

  return (
    <div
      className={`bg-[#12131D]/90 backdrop-blur-xl border border-white/10 shadow-2xl flex flex-col ${
        isMobile ? 'rounded-2xl p-4 gap-4' : 'rounded-3xl p-6 sm:p-7 gap-6'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 sm:pb-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-pink-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/20 shrink-0">
            <Sliders className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-pink-300 bg-clip-text text-transparent truncate">
              {t.eqTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-gray-400 truncate">
              {engine.isEqEnabled ? t.eqStatusActive : t.eqStatusBypass}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Toggle Button */}
          <button
            onClick={handleToggleEq}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border ${
              engine.isEqEnabled
                ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white border-pink-400/30 shadow-lg shadow-pink-500/20'
                : 'bg-white/5 hover:bg-white/10 text-gray-400 border-white/10'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                engine.isEqEnabled ? 'bg-white animate-pulse' : 'bg-gray-500'
              }`}
            />
            {t.eqEnable}
          </button>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="p-1.5 sm:p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition"
            title={t.eqReset}
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Preset Pills */}
      <div>
        <div className="text-xs font-semibold text-gray-400 mb-2 flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5 text-pink-400" />
          <span>{t.eqPreset}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {presets.map((preset) => {
            const isSelected = engine.currentPreset === preset;
            return (
              <button
                key={preset}
                onClick={() => handlePresetSelect(preset)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition border ${
                  isSelected
                    ? 'bg-pink-500/20 text-pink-300 border-pink-500/40 shadow-sm shadow-pink-500/20'
                    : 'bg-white/5 hover:bg-white/10 text-gray-400 hover:text-gray-200 border-white/5'
                }`}
              >
                {t.eqPresets[preset] || preset}
              </button>
            );
          })}
          {engine.currentPreset === 'custom' && (
            <span className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
              {t.eqPresets.custom}
            </span>
          )}
        </div>
      </div>

      {/* Quick 3-Band Dial Controls (Bass, Mid, Treble) */}
      <div className="bg-black/30 rounded-2xl p-3.5 sm:p-4 border border-white/5">
        <h3 className="text-xs font-semibold text-gray-300 mb-2.5 sm:mb-3 uppercase tracking-wider">
          {t.quickEqTuning}
        </h3>
        <div className={`grid gap-3 sm:gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
          {/* Bass */}
          <div className="flex flex-col gap-1.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <div className="flex justify-between text-xs">
              <span className="text-pink-400 font-bold">{t.eqBass}</span>
              <span className="font-mono text-gray-300">
                {engine.bassGain > 0 ? `+${engine.bassGain}` : engine.bassGain} dB
              </span>
            </div>
            <input
              type="range"
              min="-12"
              max="12"
              step="1"
              value={engine.bassGain}
              onChange={(e) => handle3BandChange('bass', parseInt(e.target.value, 10))}
              className="accent-pink-500 cursor-pointer w-full"
            />
            <div className="flex justify-between text-[10px] text-gray-500">
              <span>-12dB</span>
              <span>0dB</span>
              <span>+12dB</span>
            </div>
          </div>

          {/* Mid */}
          <div className="flex flex-col gap-1.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <div className="flex justify-between text-xs">
              <span className="text-indigo-400 font-bold">{t.eqMid}</span>
              <span className="font-mono text-gray-300">
                {engine.midGain > 0 ? `+${engine.midGain}` : engine.midGain} dB
              </span>
            </div>
            <input
              type="range"
              min="-12"
              max="12"
              step="1"
              value={engine.midGain}
              onChange={(e) => handle3BandChange('mid', parseInt(e.target.value, 10))}
              className="accent-indigo-500 cursor-pointer w-full"
            />
            <div className="flex justify-between text-[10px] text-gray-500">
              <span>-12dB</span>
              <span>0dB</span>
              <span>+12dB</span>
            </div>
          </div>

          {/* Treble */}
          <div className="flex flex-col gap-1.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <div className="flex justify-between text-xs">
              <span className="text-sky-400 font-bold">{t.eqTreble}</span>
              <span className="font-mono text-gray-300">
                {engine.trebleGain > 0 ? `+${engine.trebleGain}` : engine.trebleGain} dB
              </span>
            </div>
            <input
              type="range"
              min="-12"
              max="12"
              step="1"
              value={engine.trebleGain}
              onChange={(e) => handle3BandChange('treble', parseInt(e.target.value, 10))}
              className="accent-sky-500 cursor-pointer w-full"
            />
            <div className="flex justify-between text-[10px] text-gray-500">
              <span>-12dB</span>
              <span>0dB</span>
              <span>+12dB</span>
            </div>
          </div>
        </div>
      </div>

      {/* 10-Band Graphic Equalizer Sliders */}
      <div>
        <h3 className="text-xs font-semibold text-gray-400 mb-2.5 sm:mb-3 flex items-center justify-between">
          <span>{t.eq10Band}</span>
          <span className="text-[10px] sm:text-[11px] text-gray-500 font-normal">
            {t.eq10BandPrecision}
          </span>
        </h3>
        <div className="bg-black/40 p-3 sm:p-4 rounded-2xl border border-white/5 overflow-x-auto custom-scrollbar">
          <div className="grid grid-cols-10 gap-1.5 sm:gap-3 min-w-[320px]">
            {EQ_FREQUENCIES.map((freq, idx) => {
              const gain = engine.bandGains[idx] || 0;
              const label = freq >= 1000 ? `${freq / 1000}k` : `${freq}`;
              return (
                <div key={freq} className="flex flex-col items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] font-mono text-gray-400">
                    {gain > 0 ? `+${gain}` : gain}
                  </span>
                  <div className="h-28 sm:h-32 flex items-center justify-center">
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      step="1"
                      value={gain}
                      onChange={(e) => handleBandChange(idx, parseInt(e.target.value, 10))}
                      className="h-24 sm:h-28 w-2 appearance-none bg-white/10 rounded-lg cursor-pointer accent-pink-500 [writing-mode:vertical-lr] [direction:rtl]"
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-300 mt-1">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

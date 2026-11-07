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
import { Sun, Contrast, Palette, RefreshCcw } from 'lucide-react';
import { ImageAdjustment, Language } from '../types';
import { translations } from '../i18n/translations';

interface FilterPanelProps {
  lang: Language;
  adjustments: ImageAdjustment;
  onChangeAdjustments: (adjustments: ImageAdjustment) => void;
  onResetAdjustments: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  lang,
  adjustments,
  onChangeAdjustments,
  onResetAdjustments,
}) => {
  const t = translations[lang] || translations.ko;

  const updateField = <K extends keyof ImageAdjustment>(
    field: K,
    value: ImageAdjustment[K]
  ) => {
    onChangeAdjustments({
      ...adjustments,
      [field]: value,
    });
  };

  return (
    <div className="absolute top-14 right-4 z-40 w-72 bg-[#12131D]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-4 shadow-2xl flex flex-col gap-4 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <span className="font-bold text-white flex items-center gap-2">
          <Palette className="w-4 h-4 text-pink-400" />
          {t.filters}
        </span>
        <button
          onClick={onResetAdjustments}
          className="p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
          title="필터 초기화"
        >
          <RefreshCcw className="w-3 h-3" />
          <span className="text-[10px]">초기화</span>
        </button>
      </div>

      {/* Brightness Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-gray-300">
          <span className="flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-yellow-400" />
            {t.brightness}
          </span>
          <span className="font-mono text-gray-400">{adjustments.brightness}%</span>
        </div>
        <input
          type="range"
          min={-100}
          max={100}
          value={adjustments.brightness}
          onChange={(e) => updateField('brightness', parseInt(e.target.value))}
          className="w-full accent-pink-500 cursor-pointer"
        />
      </div>

      {/* Contrast Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-gray-300">
          <span className="flex items-center gap-1.5">
            <Contrast className="w-3.5 h-3.5 text-indigo-400" />
            {t.contrast}
          </span>
          <span className="font-mono text-gray-400">{adjustments.contrast}%</span>
        </div>
        <input
          type="range"
          min={-100}
          max={100}
          value={adjustments.contrast}
          onChange={(e) => updateField('contrast', parseInt(e.target.value))}
          className="w-full accent-pink-500 cursor-pointer"
        />
      </div>

      {/* Saturation Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-gray-300">
          <span className="flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-emerald-400" />
            {t.saturation}
          </span>
          <span className="font-mono text-gray-400">{adjustments.saturation}%</span>
        </div>
        <input
          type="range"
          min={-100}
          max={100}
          value={adjustments.saturation}
          onChange={(e) => updateField('saturation', parseInt(e.target.value))}
          className="w-full accent-pink-500 cursor-pointer"
        />
      </div>

      {/* Effect Toggles */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
        <button
          onClick={() => updateField('grayscale', !adjustments.grayscale)}
          className={`py-1.5 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
            adjustments.grayscale
              ? 'bg-pink-500/20 text-pink-300 border-pink-500/40'
              : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          {t.grayscale}
        </button>

        <button
          onClick={() => updateField('invert', !adjustments.invert)}
          className={`py-1.5 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
            adjustments.invert
              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
              : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          {t.invert}
        </button>

        <button
          onClick={() => updateField('sepia', !adjustments.sepia)}
          className={`py-1.5 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
            adjustments.sepia
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          {t.sepia}
        </button>
      </div>
    </div>
  );
};

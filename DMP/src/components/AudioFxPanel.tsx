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
import { AudioEngine } from '../audio/audioEngine';
import { Translations } from '../i18n/translations';
import {
  MicOff,
  GitMerge,
  Music4,
  Volume2,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';

interface AudioFxPanelProps {
  t: Translations;
  onUpdate: () => void;
  isMobile?: boolean;
}

export const AudioFxPanel: React.FC<AudioFxPanelProps> = ({ t, onUpdate, isMobile = false }) => {
  const engine = AudioEngine.getInstance();

  return (
    <div
      className={`bg-[#12131D]/90 backdrop-blur-xl border border-white/10 shadow-2xl flex flex-col ${
        isMobile ? 'rounded-2xl p-4 gap-4' : 'rounded-3xl p-6 sm:p-7 gap-6'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 sm:pb-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-pink-500 via-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-pink-500/20 shrink-0">
            <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-pink-300 bg-clip-text text-transparent truncate">
              {t.fxTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-gray-400 truncate">{t.fxSubtitle}</p>
          </div>
        </div>
      </div>

      {/* FX Cards Container: strictly 1 column if mobile, 2 columns on PC */}
      <div className={isMobile ? 'flex flex-col gap-3.5' : 'grid grid-cols-1 md:grid-cols-2 gap-4'}>
        {/* 1. Vocal Remover (MR Karaoke Mode) */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all hover:border-white/15">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="p-2 sm:p-2.5 rounded-xl bg-pink-500/20 text-pink-400 shrink-0 mt-0.5">
                <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white break-keep">{t.fxVocalRemover}</h3>
                <p className="text-[11px] text-gray-400 mt-1 break-keep leading-relaxed">
                  {t.fxVocalRemoverDesc}
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={() => {
                engine.setVocalRemoverEnabled(!engine.isVocalRemoverEnabled);
                onUpdate();
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                engine.isVocalRemoverEnabled ? 'bg-pink-500' : 'bg-white/10'
              }`}
              title={engine.isVocalRemoverEnabled ? '비활성화' : '활성화'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  engine.isVocalRemoverEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 2. Crossfade */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all hover:border-white/15">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="p-2 sm:p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0 mt-0.5">
                <GitMerge className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white break-keep">{t.fxCrossfade}</h3>
                <p className="text-[11px] text-gray-400 mt-1 break-keep leading-relaxed">
                  {t.fxCrossfadeDesc}
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={() => {
                engine.setCrossfadeEnabled(!engine.isCrossfadeEnabled);
                onUpdate();
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                engine.isCrossfadeEnabled ? 'bg-indigo-500' : 'bg-white/10'
              }`}
              title={engine.isCrossfadeEnabled ? '비활성화' : '활성화'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  engine.isCrossfadeEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {engine.isCrossfadeEnabled && (
            <div className="flex items-center gap-3 pt-2 border-t border-white/5">
              <span className="text-xs text-gray-300 shrink-0">
                {engine.crossfadeSeconds} {t.fxCrossfadeSec}
              </span>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={engine.crossfadeSeconds}
                onChange={(e) => {
                  engine.setCrossfadeSeconds(parseInt(e.target.value, 10));
                  onUpdate();
                }}
                className="flex-1 accent-indigo-500 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* 3. Pitch Shifter (Key) */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all hover:border-white/15">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="p-2 sm:p-2.5 rounded-xl bg-sky-500/20 text-sky-400 shrink-0 mt-0.5">
                <Music4 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white break-keep">{t.fxPitch}</h3>
                <p className="text-[11px] text-gray-400 mt-1 break-keep leading-relaxed">
                  {t.fxPitchDesc}
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={() => {
                engine.setPitchShiftEnabled(!engine.isPitchShiftEnabled);
                onUpdate();
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                engine.isPitchShiftEnabled ? 'bg-sky-500' : 'bg-white/10'
              }`}
              title={engine.isPitchShiftEnabled ? '비활성화' : '활성화'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  engine.isPitchShiftEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {engine.isPitchShiftEnabled && (
            <div className="flex items-center gap-2.5 pt-2 border-t border-white/5">
              <span className="text-xs font-mono text-sky-300 shrink-0 w-16">
                {engine.pitchSemitones > 0 ? `+${engine.pitchSemitones}` : engine.pitchSemitones} Key
              </span>
              <input
                type="range"
                min="-6"
                max="6"
                step="1"
                value={engine.pitchSemitones}
                onChange={(e) => {
                  engine.setPitchSemitones(parseInt(e.target.value, 10));
                  onUpdate();
                }}
                className="flex-1 accent-sky-500 cursor-pointer"
              />
              <button
                onClick={() => {
                  engine.setPitchSemitones(0);
                  onUpdate();
                }}
                className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white shrink-0"
                title={t.resetKeyPitch}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* 4. Volume Normalizer */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all hover:border-white/15">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white break-keep">{t.fxNormalizer}</h3>
                <p className="text-[11px] text-gray-400 mt-1 break-keep leading-relaxed">
                  {t.fxNormalizerDesc}
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={() => {
                engine.setNormalizerEnabled(!engine.isNormalizerEnabled);
                onUpdate();
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                engine.isNormalizerEnabled ? 'bg-emerald-500' : 'bg-white/10'
              }`}
              title={engine.isNormalizerEnabled ? '비활성화' : '활성화'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  engine.isNormalizerEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 5. 3D Spatial Virtualizer */}
        <div
          className={`bg-black/40 border border-white/5 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all hover:border-white/15 ${
            isMobile ? '' : 'md:col-span-2'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="p-2 sm:p-2.5 rounded-xl bg-purple-500/20 text-purple-400 shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white break-keep">{t.fxVirtualizer}</h3>
                <p className="text-[11px] text-gray-400 mt-1 break-keep leading-relaxed">
                  {t.fxVirtualizerDesc}
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={() => {
                engine.setVirtualizerEnabled(!engine.isVirtualizerEnabled);
                onUpdate();
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                engine.isVirtualizerEnabled ? 'bg-purple-500' : 'bg-white/10'
              }`}
              title={engine.isVirtualizerEnabled ? '비활성화' : '활성화'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  engine.isVirtualizerEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {engine.isVirtualizerEnabled && (
            <div className="flex items-center gap-3 pt-2 border-t border-white/5">
              <span className="text-xs text-gray-300 shrink-0">
                {t.fxVirtualizerDepth}: {Math.round(engine.spatialDepth * 100)}%
              </span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={engine.spatialDepth}
                onChange={(e) => {
                  engine.setSpatialDepth(parseFloat(e.target.value));
                  onUpdate();
                }}
                className="flex-1 accent-purple-500 cursor-pointer"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

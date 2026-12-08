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

import React, { useEffect, useRef } from 'react';
import { Track } from '../audio/audioEngine';
import { Translations } from '../i18n/translations';
import { AlignLeft, Music2 } from 'lucide-react';

interface LyricsViewerProps {
  track: Track | null;
  currentTime: number;
  t: Translations;
  onSeek?: (time: number) => void;
}

export const LyricsViewer: React.FC<LyricsViewerProps> = ({
  track,
  currentTime,
  t,
  onSeek,
}) => {
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const synced = track?.syncedLyrics;
  const rawLyrics = track?.lyrics;

  // Find currently active lyric index
  let activeIndex = -1;
  if (synced && synced.length > 0) {
    for (let i = 0; i < synced.length; i++) {
      if (currentTime >= synced[i].time) {
        activeIndex = i;
      } else {
        break;
      }
    }
  }

  // Auto scroll to active lyric
  useEffect(() => {
    if (activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex]);

  return (
    <div className="bg-[#12131D]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 h-full min-h-[380px]">
      <div className="flex items-center gap-3 border-b border-white/10 pb-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/20">
          <AlignLeft className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-pink-300 bg-clip-text text-transparent">
            {t.tabLyrics}
          </h2>
          <p className="text-xs text-gray-400">
            {track ? `${track.title} - ${track.artist}` : t.noTrackPlaying}
          </p>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto max-h-[350px] space-y-3 py-4 text-center custom-scrollbar"
      >
        {synced && synced.length > 0 ? (
          synced.map((line, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={idx}
                ref={isActive ? activeLineRef : null}
                onClick={() => onSeek && onSeek(line.time)}
                className={`cursor-pointer transition-all duration-300 py-1.5 px-3 rounded-xl ${
                  isActive
                    ? 'text-pink-300 font-extrabold text-lg sm:text-xl scale-105 bg-pink-500/10 shadow-sm'
                    : 'text-gray-400 hover:text-gray-200 text-sm font-medium'
                }`}
              >
                {line.text}
              </div>
            );
          })
        ) : rawLyrics ? (
          <div className="text-sm text-gray-300 whitespace-pre-line leading-relaxed font-medium px-4">
            {rawLyrics}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full py-16 text-gray-500">
            <Music2 className="w-12 h-12 text-gray-600 mb-2" />
            <p className="text-sm font-semibold">{t.lyricsNotFound}</p>
            <p className="text-xs text-gray-600 mt-1">
              MP3 파일에 ID3 가사 태그 또는 동기화 가사(LRC)가 포함되어 있지 않습니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

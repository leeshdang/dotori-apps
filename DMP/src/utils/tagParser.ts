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

// @ts-ignore
import jsmediatags from 'jsmediatags/dist/jsmediatags.min.js';
import { Track } from '../audio/audioEngine';

export function parseLrcLyrics(lrcText: string): Array<{ time: number; text: string }> {
  const lines = lrcText.split('\n');
  const result: Array<{ time: number; text: string }> = [];
  const timeRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/g;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    let match;
    const timestamps: number[] = [];
    while ((match = timeRegex.exec(trimmed)) !== null) {
      const min = parseInt(match[1], 10);
      const sec = parseInt(match[2], 10);
      const ms = match[3] ? parseInt(match[3].padEnd(3, '0').slice(0, 3), 10) : 0;
      timestamps.push(min * 60 + sec + ms / 1000);
    }

    const text = trimmed.replace(timeRegex, '').trim();
    if (text && timestamps.length > 0) {
      for (const t of timestamps) {
        result.push({ time: t, text });
      }
    }
  }

  result.sort((a, b) => a.time - b.time);
  return result;
}

export async function parseAudioFile(file: File): Promise<Track> {
  const url = URL.createObjectURL(file);
  const cleanName = file.name.replace(/\.[^/.]+$/, '');

  let title = cleanName;
  let artist = '알 수 없는 아티스트';
  let album = '알 수 없는 앨범';
  let cover: string | undefined = undefined;
  let lyrics: string | undefined = undefined;

  // Split "Artist - Title" if present
  if (cleanName.includes(' - ')) {
    const parts = cleanName.split(' - ');
    artist = parts[0].trim();
    title = parts.slice(1).join(' - ').trim();
  }

  // 1. Extract ID3 Tags (Non-blocking, safe)
  try {
    const tags: any = await new Promise((resolve) => {
      // 2-second timeout for ID3 reading in case of corrupted file headers
      const timer = setTimeout(() => resolve(null), 2000);
      try {
        jsmediatags.read(file, {
          onSuccess: (tag: any) => {
            clearTimeout(timer);
            resolve(tag.tags);
          },
          onError: () => {
            clearTimeout(timer);
            resolve(null);
          },
        });
      } catch {
        clearTimeout(timer);
        resolve(null);
      }
    });

    if (tags) {
      if (tags.title && typeof tags.title === 'string' && tags.title.trim()) {
        title = tags.title.trim();
      }
      if (tags.artist && typeof tags.artist === 'string' && tags.artist.trim()) {
        artist = tags.artist.trim();
      }
      if (tags.album && typeof tags.album === 'string' && tags.album.trim()) {
        album = tags.album.trim();
      }
      if (tags.lyrics && tags.lyrics.lyrics && typeof tags.lyrics.lyrics === 'string') {
        lyrics = tags.lyrics.lyrics.trim();
      }

      // High-performance album picture parsing:
      // Convert raw byte array directly to lightweight Blob URL (~50 bytes)
      // Never perform millions of string concatenations or gigantic Base64 strings!
      if (tags.picture && tags.picture.data && tags.picture.data.length > 0) {
        try {
          const byteArray = new Uint8Array(tags.picture.data);
          const mimeType = tags.picture.format || 'image/jpeg';
          const blob = new Blob([byteArray], { type: mimeType });
          cover = URL.createObjectURL(blob);
        } catch (imgErr) {
          console.warn('Cover image blob creation failed:', imgErr);
        }
      }
    }
  } catch (e) {
    // Graceful fallback to filename metadata
  }

  // 2. Safe Duration Extraction (with timeout and native audio release)
  let duration = 0;
  try {
    duration = await new Promise<number>((resolve) => {
      const tempAudio = new Audio();
      const timer = setTimeout(() => {
        cleanup();
        resolve(0);
      }, 1500);

      const cleanup = () => {
        clearTimeout(timer);
        tempAudio.removeEventListener('loadedmetadata', onLoaded);
        tempAudio.removeEventListener('error', onError);
        tempAudio.src = '';
        tempAudio.load();
      };

      const onLoaded = () => {
        const d = tempAudio.duration || 0;
        cleanup();
        resolve(d);
      };

      const onError = () => {
        cleanup();
        resolve(0);
      };

      tempAudio.addEventListener('loadedmetadata', onLoaded);
      tempAudio.addEventListener('error', onError);
      tempAudio.src = url;
    });
  } catch {
    duration = 0;
  }

  let syncedLyrics: Array<{ time: number; text: string }> | undefined;
  if (lyrics && lyrics.includes('[')) {
    syncedLyrics = parseLrcLyrics(lyrics);
  }

  return {
    id: `track-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    artist,
    album,
    duration,
    url,
    cover,
    lyrics,
    syncedLyrics,
    fileName: file.name,
  };
}

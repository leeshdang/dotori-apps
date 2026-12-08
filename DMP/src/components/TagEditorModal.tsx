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

import React, { useState, useEffect } from 'react';
import { Track } from '../audio/audioEngine';
import { Translations } from '../i18n/translations';
import { parseLrcLyrics } from '../utils/tagParser';
import { X, Tag, FileText, Check } from 'lucide-react';

interface TagEditorModalProps {
  isOpen: boolean;
  track: Track | null;
  t: Translations;
  onClose: () => void;
  onSave: (updatedTrack: Track) => void;
}

export const TagEditorModal: React.FC<TagEditorModalProps> = ({
  isOpen,
  track,
  t,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [lyrics, setLyrics] = useState('');

  useEffect(() => {
    if (track) {
      setTitle(track.title || '');
      setArtist(track.artist || '');
      setAlbum(track.album || '');
      setLyrics(track.lyrics || '');
    }
  }, [track]);

  if (!isOpen || !track) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    let syncedLyrics = undefined;
    if (lyrics && lyrics.includes('[')) {
      syncedLyrics = parseLrcLyrics(lyrics);
    }

    const updated: Track = {
      ...track,
      title: title.trim() || 'Untitled',
      artist: artist.trim() || 'Unknown Artist',
      album: album.trim() || 'Unknown Album',
      lyrics: lyrics.trim(),
      syncedLyrics,
    };

    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl flex flex-col gap-5 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{t.tagEditorTitle}</h2>
            <p className="text-xs text-gray-400">{t.tagEditorDesc}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-300">곡 제목 (Title)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-300">아티스트 (Artist)</label>
              <input
                type="text"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-300">앨범 (Album)</label>
              <input
                type="text"
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-pink-400" />
                <span>가사 (Lyrics / LRC 지원)</span>
              </label>
              <span className="text-[10px] text-gray-500">[00:12.34] 타임싱크 지원</span>
            </div>
            <textarea
              rows={6}
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="일반 가사 또는 [01:23.45] 타임태그가 포함된 LRC 가사를 입력하세요."
              className="bg-black/50 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500 font-mono resize-none custom-scrollbar"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold transition"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-pink-500/20 flex items-center gap-1.5 transition"
            >
              <Check className="w-4 h-4" />
              <span>{t.saveChanges}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

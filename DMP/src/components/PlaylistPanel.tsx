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

import React, { useState } from 'react';
import { Track } from '../audio/audioEngine';
import { Translations } from '../i18n/translations';
import {
  FolderPlus,
  FilePlus,
  Trash2,
  Search,
  Music,
  Play,
  Pause,
  Download,
  Upload,
  Plus,
  ListMusic,
  Tag,
} from 'lucide-react';

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
  createdAt: number;
}

interface PlaylistPanelProps {
  t: Translations;
  playlists: Playlist[];
  activePlaylistId: string;
  currentTrack: Track | null;
  isPlaying: boolean;
  onSelectPlaylist: (id: string) => void;
  onCreatePlaylist: (name: string) => void;
  onDeletePlaylist: (id: string) => void;
  onAddFiles: () => void;
  onAddFolder: () => void;
  onSelectTrack: (track: Track) => void;
  onRemoveTrack: (trackId: string) => void;
  onEditTrack?: (track: Track) => void;
  onExportPlaylists: () => void;
  onImportPlaylists: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const PlaylistPanel: React.FC<PlaylistPanelProps> = ({
  t,
  playlists,
  activePlaylistId,
  currentTrack,
  isPlaying,
  onSelectPlaylist,
  onCreatePlaylist,
  onDeletePlaylist,
  onAddFiles,
  onAddFolder,
  onSelectTrack,
  onRemoveTrack,
  onEditTrack,
  onExportPlaylists,
  onImportPlaylists,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [newListName, setNewListName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const activePlaylist = playlists.find((p) => p.id === activePlaylistId) || playlists[0];
  const tracks = activePlaylist ? activePlaylist.tracks : [];

  const filteredTracks = tracks.filter((trk) => {
    const q = searchQuery.toLowerCase();
    return trk.title.toLowerCase().includes(q) || trk.artist.toLowerCase().includes(q);
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newListName.trim()) {
      onCreatePlaylist(newListName.trim());
      setNewListName('');
      setIsCreating(false);
    }
  };

  const formatDuration = (sec: number) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-[#12131D]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col gap-5 h-full">
      {/* Top Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <ListMusic className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-pink-300 bg-clip-text text-transparent">
              {t.tabPlaylist}
            </h2>
            <p className="text-xs text-gray-400">
              {playlists.length}개 보관함 · 현재 목록 {tracks.length}곡
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* File & Folder add buttons */}
          <button
            onClick={onAddFiles}
            className="px-3 py-1.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/30 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <FilePlus className="w-4 h-4" />
            <span>{t.openFiles}</span>
          </button>
          <button
            onClick={onAddFolder}
            className="px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <FolderPlus className="w-4 h-4" />
            <span>{t.openFolder}</span>
          </button>

          {/* Export / Import */}
          <button
            onClick={onExportPlaylists}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition"
            title="플레이리스트 JSON 내보내기"
          >
            <Download className="w-4 h-4" />
          </button>
          <label className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition cursor-pointer" title="플레이리스트 JSON 불러오기">
            <Upload className="w-4 h-4" />
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={onImportPlaylists}
            />
          </label>
        </div>
      </div>

      {/* Playlist Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-1">
        {playlists.map((pl) => {
          const isActive = pl.id === activePlaylistId;
          return (
            <div
              key={pl.id}
              className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition border ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 border-pink-500/40 text-pink-200'
                  : 'bg-white/5 hover:bg-white/10 border-white/5 text-gray-400 hover:text-gray-200'
              }`}
              onClick={() => onSelectPlaylist(pl.id)}
            >
              <span>{pl.name}</span>
              <span className="text-[10px] text-gray-400">({pl.tracks.length})</span>
              {playlists.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`'${pl.name}' 재생목록을 삭제하시겠습니까?`)) {
                      onDeletePlaylist(pl.id);
                    }
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition ml-1"
                  title={t.deletePlaylist}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        {isCreating ? (
          <form onSubmit={handleCreateSubmit} className="flex items-center gap-1">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="목록 이름"
              autoFocus
              className="bg-black/50 border border-pink-500/50 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="px-2 py-1 rounded-xl bg-pink-500 text-white text-xs font-semibold"
            >
              확인
            </button>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-2 py-1 rounded-xl bg-white/10 text-gray-400 text-xs"
            >
              취소
            </button>
          </form>
        ) : (
          <button
            onClick={() => setIsCreating(true)}
            className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-dashed border-white/20 text-gray-400 hover:text-white text-xs font-medium flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.newPlaylist}</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-pink-500/50"
        />
      </div>

      {/* Tracks List */}
      <div className="flex-1 overflow-y-auto max-h-[360px] pr-1 space-y-1.5 custom-scrollbar">
        {filteredTracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
            <Music className="w-12 h-12 text-gray-600 mb-3" />
            <p className="text-sm font-semibold">{t.emptyPlaylist}</p>
            <p className="text-xs text-gray-600 mt-1">{t.emptyPlaylistDesc}</p>
          </div>
        ) : (
          filteredTracks.map((trk, index) => {
            const isCur = currentTrack?.id === trk.id;
            return (
              <div
                key={trk.id}
                onClick={() => onSelectTrack(trk)}
                className={`group flex items-center justify-between p-2.5 rounded-2xl cursor-pointer transition border ${
                  isCur
                    ? 'bg-gradient-to-r from-pink-500/20 via-indigo-500/15 to-transparent border-pink-500/40 text-pink-200 shadow-md shadow-pink-500/10'
                    : 'bg-white/5 hover:bg-white/10 border-white/5 text-gray-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Track Cover or Number */}
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-black/40 flex-shrink-0 flex items-center justify-center border border-white/10">
                    {trk.cover ? (
                      <img src={trk.cover} alt="cover" className="w-full h-full object-cover" />
                    ) : (
                      <Music className="w-5 h-5 text-gray-500" />
                    )}
                    {isCur && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-pink-400">
                        {isPlaying ? (
                          <div className="flex items-end gap-0.5 h-4">
                            <span className="w-1 bg-pink-400 animate-pulse h-4 rounded-full" />
                            <span className="w-1 bg-indigo-400 animate-pulse h-2 rounded-full delay-100" />
                            <span className="w-1 bg-sky-400 animate-pulse h-3 rounded-full delay-200" />
                          </div>
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Title & Artist */}
                  <div className="min-w-0">
                    <p className={`text-xs font-bold truncate ${isCur ? 'text-pink-300' : 'text-gray-100'}`}>
                      {index + 1}. {trk.title}
                    </p>
                    <p className="text-[11px] text-gray-400 truncate">
                      {trk.artist} · {trk.album}
                    </p>
                  </div>
                </div>

                {/* Duration & Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <span className="text-[11px] font-mono text-gray-400">
                    {formatDuration(trk.duration)}
                  </span>
                  {onEditTrack && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTrack(trk);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:text-pink-300 text-gray-500 transition"
                      title={t.editTrack}
                    >
                      <Tag className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveTrack(trk.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:text-red-400 text-gray-500 transition"
                    title="트랙 삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

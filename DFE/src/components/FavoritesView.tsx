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
import {
  Star,
  FolderHeart,
  ExternalLink,
  FolderOpen,
  Trash2,
  Search,
  FileText,
  Image as ImageIcon,
  Film,
  Music,
  FileCode,
  File as GenericFile
} from 'lucide-react';
import { Bookmark, FavoriteFile } from '../types';
import { fsService } from '../services/fsService';
import { Translations } from '../i18n/translations';

interface FavoritesViewProps {
  bookmarks: Bookmark[];
  favoriteFiles: FavoriteFile[];
  onNavigateToFolder: (path: string) => void;
  onRemoveBookmark: (id: string) => void;
  onRemoveFavoriteFile: (id: string) => void;
  t: Translations;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  bookmarks,
  favoriteFiles,
  onNavigateToFolder,
  onRemoveBookmark,
  onRemoveFavoriteFile,
  t
}) => {
  const [filterType, setFilterType] = useState<'all' | 'folders' | 'files'>('all');
  const [query, setQuery] = useState('');

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredBookmarks = bookmarks.filter(b =>
    b.name.toLowerCase().includes(query.toLowerCase()) || b.path.toLowerCase().includes(query.toLowerCase())
  );

  const filteredFiles = favoriteFiles.filter(f =>
    f.name.toLowerCase().includes(query.toLowerCase()) || f.path.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0F] overflow-y-auto p-6 select-none">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Star className="w-5 h-5 fill-amber-400" />
              </div>
              {t.tabFavorites}
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              자주 사용하는 폴더 북마크와 중요한 즐겨찾기 파일을 한눈에 모아보고 바로 실행합니다.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="즐겨찾기 검색..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-48 bg-[#12131D] border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 outline-none focus:border-pink-500"
              />
            </div>

            <div className="flex bg-[#12131D] p-1 rounded-xl border border-white/10 text-xs">
              {(['all', 'folders', 'files'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilterType(tab)}
                  className={`px-3 py-1 rounded-lg transition ${
                    filterType === tab
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white font-bold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab === 'all' ? '전체' : tab === 'folders' ? '폴더' : '파일'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bookmarked Folders */}
        {(filterType === 'all' || filterType === 'folders') && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <FolderHeart className="w-4 h-4 text-pink-400" />
              <span>{t.bookmarks} ({filteredBookmarks.length})</span>
            </h3>

            {filteredBookmarks.length === 0 ? (
              <p className="text-xs text-gray-500 italic p-4 bg-white/5 rounded-2xl border border-white/5">
                등록된 폴더 북마크가 없습니다. 탐색기 좌측 사이드바에서 [+] 버튼을 눌러 추가하세요.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredBookmarks.map(bm => (
                  <div
                    key={bm.id}
                    className="dotori-glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3 group"
                  >
                    <div
                      onClick={() => onNavigateToFolder(bm.path)}
                      className="flex items-center gap-2.5 truncate flex-1 cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-pink-500/15 flex items-center justify-center text-pink-400 shrink-0">
                        <FolderHeart className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-semibold text-gray-200 block truncate group-hover:text-pink-400 transition">
                          {bm.name}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono truncate block" title={bm.path}>
                          {bm.path}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onRemoveBookmark(bm.id)}
                      className="p-1.5 text-gray-500 hover:text-rose-400 hover:bg-white/10 rounded-lg transition"
                      title="북마크 해제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Favorite Files */}
        {(filterType === 'all' || filterType === 'files') && (
          <div className="space-y-3 pt-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>{t.favorites} ({filteredFiles.length})</span>
            </h3>

            {filteredFiles.length === 0 ? (
              <p className="text-xs text-gray-500 italic p-4 bg-white/5 rounded-2xl border border-white/5">
                즐겨찾기에 등록된 파일이 없습니다. 탐색기 목록에서 별표(★)를 눌러 등록할 수 있습니다.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredFiles.map(fav => (
                  <div
                    key={fav.id}
                    className="dotori-glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3 group"
                  >
                    <div
                      onClick={() => fsService.openExternal(fav.path)}
                      className="flex items-center gap-2.5 truncate flex-1 cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400 shrink-0">
                        <Star className="w-4 h-4 fill-amber-400/40" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-semibold text-gray-200 block truncate group-hover:text-amber-400 transition">
                          {fav.name}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
                          <span>{formatBytes(fav.size)}</span>
                          <span>•</span>
                          <span className="uppercase">{fav.ext.replace('.', '')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          const dir = fav.path.substring(0, fav.path.lastIndexOf('\\'));
                          onNavigateToFolder(dir);
                        }}
                        className="p-1.5 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg transition"
                        title="해당 폴더로 이동"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onRemoveFavoriteFile(fav.id)}
                        className="p-1.5 text-gray-500 hover:text-rose-400 hover:bg-white/10 rounded-lg transition"
                        title="즐겨찾기 해제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

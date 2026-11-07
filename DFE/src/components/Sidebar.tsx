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
  HardDrive,
  Folder,
  FolderHeart,
  Star,
  Clock,
  Pin,
  Trash2,
  Plus,
  Monitor,
  Download,
  FileText,
  Image as ImageIcon,
  Film,
  Music
} from 'lucide-react';
import { Bookmark, FavoriteFile } from '../types';
import { Translations } from '../i18n/translations';

interface SidebarProps {
  drives: string[];
  currentPath: string;
  onNavigate: (path: string) => void;
  bookmarks: Bookmark[];
  onAddBookmark: (path: string) => void;
  onRemoveBookmark: (id: string) => void;
  favoriteFiles: FavoriteFile[];
  onSelectFavoriteFile: (file: FavoriteFile) => void;
  recentPaths: string[];
  t: Translations;
}

export const Sidebar: React.FC<SidebarProps> = ({
  drives,
  currentPath,
  onNavigate,
  bookmarks,
  onAddBookmark,
  onRemoveBookmark,
  favoriteFiles,
  onSelectFavoriteFile,
  recentPaths,
  t
}) => {
  // Quick Access default shortcuts
  const defaultShortcuts = [
    { name: '바탕 화면 (Desktop)', icon: Monitor, getPath: () => 'C:\\Users\\leesh\\Desktop' },
    { name: '다운로드 (Downloads)', icon: Download, getPath: () => 'C:\\Users\\leesh\\Downloads' },
    { name: '문서 (Documents)', icon: FileText, getPath: () => 'C:\\Users\\leesh\\Documents' },
    { name: '사진 (Pictures)', icon: ImageIcon, getPath: () => 'C:\\Users\\leesh\\Pictures' },
    { name: '동영상 (Videos)', icon: Film, getPath: () => 'C:\\Users\\leesh\\Videos' },
    { name: '음악 (Music)', icon: Music, getPath: () => 'C:\\Users\\leesh\\Music' },
    { name: 'DFE 작업 공간', icon: Folder, getPath: () => 'D:\\DFE' },
  ];

  const isCurrentBookmark = bookmarks.some(b => b.path.toLowerCase() === currentPath.toLowerCase());

  return (
    <aside className="w-64 bg-[#0E0F18]/95 border-r border-white/10 flex flex-col shrink-0 overflow-y-auto select-none p-3 space-y-6">
      {/* Drives section */}
      <div>
        <div className="flex items-center justify-between px-2 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
          <span>{t.drives}</span>
          <span className="text-[10px] text-pink-400 font-mono">{drives.length}</span>
        </div>
        <div className="space-y-1">
          {drives.map(drive => {
            const isActive = currentPath.toLowerCase().startsWith(drive.toLowerCase());
            return (
              <button
                key={drive}
                onClick={() => onNavigate(drive)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/30'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <HardDrive className={`w-4 h-4 ${isActive ? 'text-pink-400' : 'text-gray-400'}`} />
                  <span>{drive}</span>
                </div>
                <span className="text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded">NTFS</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Access */}
      <div>
        <div className="px-2 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
          {t.quickAccess}
        </div>
        <div className="space-y-1">
          {defaultShortcuts.map((item, idx) => {
            const p = item.getPath();
            const isActive = currentPath.toLowerCase() === p.toLowerCase();
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => onNavigate(p)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
                  isActive
                    ? 'bg-indigo-600/25 text-white font-medium border border-indigo-500/30'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-gray-400'}`} />
                <span className="truncate">{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bookmarks */}
      <div>
        <div className="flex items-center justify-between px-2 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <Pin className="w-3.5 h-3.5 text-pink-400" />
            <span>{t.bookmarks}</span>
          </div>
          {!isCurrentBookmark && (
            <button
              onClick={() => onAddBookmark(currentPath)}
              title="현재 폴더 북마크 추가"
              className="p-1 hover:bg-white/10 text-pink-400 rounded-md transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {bookmarks.length === 0 ? (
          <p className="px-3 py-2 text-[11px] text-gray-500 italic">북마크된 폴더가 없습니다</p>
        ) : (
          <div className="space-y-1">
            {bookmarks.map(bm => {
              const isActive = currentPath.toLowerCase() === bm.path.toLowerCase();
              return (
                <div
                  key={bm.id}
                  className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs transition ${
                    isActive
                      ? 'bg-pink-500/20 text-white border border-pink-500/30 font-medium'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <button
                    onClick={() => onNavigate(bm.path)}
                    className="flex items-center gap-2 truncate text-left flex-1"
                  >
                    <FolderHeart className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                    <span className="truncate">{bm.name}</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveBookmark(bm.id);
                    }}
                    title="북마크 제거"
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-rose-400 rounded transition"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Favorite Files */}
      {favoriteFiles.length > 0 && (
        <div>
          <div className="flex items-center justify-between px-2 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
            <div className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{t.favorites}</span>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">{favoriteFiles.length}</span>
          </div>
          <div className="space-y-1">
            {favoriteFiles.slice(0, 8).map(fav => (
              <button
                key={fav.id}
                onClick={() => onSelectFavoriteFile(fav)}
                className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-gray-300 hover:bg-white/5 hover:text-white transition text-left"
              >
                <Star className="w-3 h-3 text-amber-400 shrink-0 fill-amber-400/30" />
                <span className="truncate flex-1">{fav.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recent Locations */}
      {recentPaths.length > 0 && (
        <div>
          <div className="px-2 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.recent}</span>
          </div>
          <div className="space-y-1">
            {recentPaths.slice(0, 5).map((rp, idx) => (
              <button
                key={idx}
                onClick={() => onNavigate(rp)}
                className="w-full text-left px-3 py-1.5 rounded-xl text-[11px] text-gray-400 hover:bg-white/5 hover:text-gray-200 truncate transition"
                title={rp}
              >
                {rp.split('\\').pop() || rp}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};

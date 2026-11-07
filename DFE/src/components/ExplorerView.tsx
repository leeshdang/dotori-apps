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
  Folder,
  File as GenericFile,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCw,
  FolderPlus,
  Search,
  LayoutGrid,
  List as ListIcon,
  Columns2,
  Trash2,
  Edit2,
  Star,
  ExternalLink,
  FolderOpen,
  Copy,
  Check,
  Image as ImageIcon,
  Film,
  Music,
  FileCode,
  FileSpreadsheet
} from 'lucide-react';
import { FileItem, FavoriteFile } from '../types';
import { fsService } from '../services/fsService';
import { Translations } from '../i18n/translations';

interface ExplorerViewProps {
  currentPath: string;
  items: FileItem[];
  selectedItem: FileItem | null;
  onSelectItem: (item: FileItem) => void;
  onNavigate: (path: string) => void;
  onBack: () => void;
  onForward: () => void;
  canBack: boolean;
  canForward: boolean;
  onRefresh: () => void;
  favoriteFiles: FavoriteFile[];
  onToggleFavorite: (item: FileItem) => void;
  onOpenBatchRenameWithFiles: (files: FileItem[]) => void;
  t: Translations;
}

export const ExplorerView: React.FC<ExplorerViewProps> = ({
  currentPath,
  items,
  selectedItem,
  onSelectItem,
  onNavigate,
  onBack,
  onForward,
  canBack,
  canForward,
  onRefresh,
  favoriteFiles,
  onToggleFavorite,
  onOpenBatchRenameWithFiles,
  t
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [inputPath, setInputPath] = useState(currentPath);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<'name' | 'size' | 'mtime' | 'ext'>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);

  // Parse path segments for breadcrumbs
  const pathSegments = currentPath.split('\\').filter(Boolean);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (item: FileItem) => {
    if (item.isDirectory) return <Folder className="w-5 h-5 text-amber-400 fill-amber-400/20" />;
    const ext = item.ext.toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(ext)) {
      return <ImageIcon className="w-5 h-5 text-pink-400" />;
    }
    if (['.mp4', '.mkv', '.webm', '.avi'].includes(ext)) {
      return <Film className="w-5 h-5 text-indigo-400" />;
    }
    if (['.mp3', '.wav', '.flac', '.ogg'].includes(ext)) {
      return <Music className="w-5 h-5 text-cyan-400" />;
    }
    if (['.js', '.ts', '.tsx', '.jsx', '.py', '.html', '.css', '.json', '.c', '.cpp', '.md'].includes(ext)) {
      return <FileCode className="w-5 h-5 text-emerald-400" />;
    }
    if (['.pdf'].includes(ext)) {
      return <FileSpreadsheet className="w-5 h-5 text-rose-400" />;
    }
    return <GenericFile className="w-5 h-5 text-gray-400" />;
  };

  // Filter items by search query
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort items
  const sortedItems = [...filteredItems].sort((a, b) => {
    // Directories always first
    if (a.isDirectory && !b.isDirectory) return -1;
    if (!a.isDirectory && b.isDirectory) return 1;

    let res = 0;
    if (sortBy === 'name') res = a.name.localeCompare(b.name);
    else if (sortBy === 'size') res = a.size - b.size;
    else if (sortBy === 'mtime') res = new Date(a.mtime).getTime() - new Date(b.mtime).getTime();
    else if (sortBy === 'ext') res = a.ext.localeCompare(b.ext);

    return sortAsc ? res : -res;
  });

  const handleItemClick = (item: FileItem, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      const next = new Set(selectedPaths);
      if (next.has(item.path)) next.delete(item.path);
      else next.add(item.path);
      setSelectedPaths(next);
      onSelectItem(item);
    } else {
      setSelectedPaths(new Set([item.path]));
      onSelectItem(item);
    }
  };

  const handleDoubleClick = (item: FileItem) => {
    if (item.isDirectory) {
      onNavigate(item.path);
    } else {
      fsService.openExternal(item.path);
    }
  };

  const handleGoUp = () => {
    const parent = currentPath.substring(0, currentPath.lastIndexOf('\\'));
    if (parent) {
      onNavigate(parent.includes('\\') ? parent : `${parent}\\`);
    }
  };

  const handlePathSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditingPath(false);
    if (inputPath.trim()) {
      onNavigate(inputPath.trim());
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const target = `${currentPath.endsWith('\\') ? currentPath : currentPath + '\\'}${newFolderName.trim()}`;
    await fsService.mkdir(target);
    setNewFolderName('');
    setShowNewFolderModal(false);
    onRefresh();
  };

  const handleDeleteSelected = async () => {
    const targets = Array.from(selectedPaths);
    if (targets.length === 0) return;
    if (window.confirm(`${targets.length}개 항목을 삭제하시겠습니까?`)) {
      await fsService.deleteFiles(targets, false);
      setSelectedPaths(new Set());
      onRefresh();
    }
  };

  const isFavorited = (path: string) => favoriteFiles.some(f => f.path.toLowerCase() === path.toLowerCase());

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#0A0A0F] select-none">
      {/* Top Address & Navigation Bar */}
      <div className="p-3 bg-[#0E0F18]/80 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onBack}
            disabled={!canBack}
            title={t.back}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-gray-300 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onForward}
            disabled={!canForward}
            title={t.forward}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-gray-300 transition"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleGoUp}
            title={t.up}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            onClick={onRefresh}
            title={t.refresh}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Breadcrumb Path Bar */}
        <div className="flex-1 min-w-0 bg-[#12131D] border border-white/10 rounded-xl px-3 py-1.5 flex items-center text-xs overflow-hidden">
          {isEditingPath ? (
            <form onSubmit={handlePathSubmit} className="w-full">
              <input
                type="text"
                autoFocus
                value={inputPath}
                onChange={(e) => setInputPath(e.target.value)}
                onBlur={() => setIsEditingPath(false)}
                className="w-full bg-transparent text-white font-mono outline-none"
              />
            </form>
          ) : (
            <div
              className="flex items-center gap-1 overflow-x-auto whitespace-nowrap cursor-text w-full py-0.5"
              onClick={() => {
                setInputPath(currentPath);
                setIsEditingPath(true);
              }}
            >
              {pathSegments.map((segment, idx) => {
                const segmentPath = pathSegments.slice(0, idx + 1).join('\\') + (idx === 0 ? '\\' : '');
                return (
                  <React.Fragment key={idx}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(segmentPath);
                      }}
                      className="text-gray-300 hover:text-pink-400 font-medium px-1 py-0.5 rounded hover:bg-white/5 transition"
                    >
                      {segment}
                    </button>
                    {idx < pathSegments.length - 1 && (
                      <ChevronRight className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Tools: Search + View Mode */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-40 sm:w-52 bg-[#12131D] border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pink-500/50 transition"
            />
          </div>

          <button
            onClick={() => setShowNewFolderModal(true)}
            title={t.newFolder}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 transition"
          >
            <FolderPlus className="w-4 h-4 text-pink-400" />
          </button>

          <div className="flex bg-[#12131D] p-0.5 rounded-xl border border-white/10">
            <button
              onClick={() => setViewMode('list')}
              title={t.viewList}
              className={`p-1.5 rounded-lg transition ${viewMode === 'list' ? 'bg-pink-500/20 text-pink-400' : 'text-gray-400 hover:text-white'}`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              title={t.viewGrid}
              className={`p-1.5 rounded-lg transition ${viewMode === 'grid' ? 'bg-pink-500/20 text-pink-400' : 'text-gray-400 hover:text-white'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Action Bar when items selected */}
      {selectedPaths.size > 0 && (
        <div className="px-4 py-2 bg-pink-500/10 border-b border-pink-500/20 flex items-center justify-between text-xs text-pink-300">
          <span className="font-semibold">{selectedPaths.size} {t.selectedCount}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const selectedItemsList = items.filter(i => selectedPaths.has(i.path) && !i.isDirectory);
                onOpenBatchRenameWithFiles(selectedItemsList);
              }}
              className="px-2.5 py-1 rounded-lg bg-pink-500/20 hover:bg-pink-500/30 text-white font-medium transition flex items-center gap-1.5"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>대량 일괄 이름변경</span>
            </button>
            <button
              onClick={handleDeleteSelected}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-medium transition flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.delete}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main File Listing View */}
      <div className="flex-1 overflow-y-auto p-3">
        {sortedItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 text-xs">
            <Folder className="w-12 h-12 stroke-[1] mb-2 text-gray-600" />
            <p>{t.noItems}</p>
          </div>
        ) : viewMode === 'list' ? (
          /* List / Table View */
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px] tracking-wider sticky top-0 bg-[#0A0A0F] z-10">
                <th
                  onClick={() => {
                    if (sortBy === 'name') setSortAsc(!sortAsc);
                    else { setSortBy('name'); setSortAsc(true); }
                  }}
                  className="py-2 px-3 font-semibold cursor-pointer hover:text-white"
                >
                  {t.name} {sortBy === 'name' && (sortAsc ? '▲' : '▼')}
                </th>
                <th
                  onClick={() => {
                    if (sortBy === 'mtime') setSortAsc(!sortAsc);
                    else { setSortBy('mtime'); setSortAsc(true); }
                  }}
                  className="py-2 px-3 font-semibold cursor-pointer hover:text-white w-44"
                >
                  {t.modified} {sortBy === 'mtime' && (sortAsc ? '▲' : '▼')}
                </th>
                <th
                  onClick={() => {
                    if (sortBy === 'ext') setSortAsc(!sortAsc);
                    else { setSortBy('ext'); setSortAsc(true); }
                  }}
                  className="py-2 px-3 font-semibold cursor-pointer hover:text-white w-24"
                >
                  {t.type} {sortBy === 'ext' && (sortAsc ? '▲' : '▼')}
                </th>
                <th
                  onClick={() => {
                    if (sortBy === 'size') setSortAsc(!sortAsc);
                    else { setSortBy('size'); setSortAsc(true); }
                  }}
                  className="py-2 px-3 font-semibold cursor-pointer hover:text-white text-right w-28"
                >
                  {t.size} {sortBy === 'size' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-2 px-3 w-12 text-center">★</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sortedItems.map((item) => {
                const isSelected = selectedPaths.has(item.path);
                const fav = isFavorited(item.path);
                return (
                  <tr
                    key={item.path}
                    onClick={(e) => handleItemClick(item, e)}
                    onDoubleClick={() => handleDoubleClick(item)}
                    className={`hover:bg-white/5 cursor-pointer transition ${
                      isSelected
                        ? 'bg-pink-500/15 text-white font-medium border-l-2 border-pink-500'
                        : 'text-gray-300'
                    }`}
                  >
                    <td className="py-2 px-3 flex items-center gap-2.5 truncate max-w-xs sm:max-w-md">
                      {getFileIcon(item)}
                      <span className="truncate">{item.name}</span>
                    </td>
                    <td className="py-2 px-3 text-gray-400 font-mono text-[11px] truncate">
                      {item.mtime ? new Date(item.mtime).toLocaleString() : '-'}
                    </td>
                    <td className="py-2 px-3 text-gray-400 font-mono text-[11px] uppercase">
                      {item.isDirectory ? '폴더' : item.ext.replace('.', '') || '파일'}
                    </td>
                    <td className="py-2 px-3 text-gray-400 font-mono text-[11px] text-right">
                      {item.isDirectory ? '-' : formatBytes(item.size)}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {!item.isDirectory && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(item);
                          }}
                          className={`p-1 rounded transition ${fav ? 'text-amber-400' : 'text-gray-600 hover:text-gray-400'}`}
                        >
                          <Star className={`w-3.5 h-3.5 ${fav ? 'fill-amber-400' : ''}`} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          /* Grid Card View */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {sortedItems.map((item) => {
              const isSelected = selectedPaths.has(item.path);
              const fav = isFavorited(item.path);
              return (
                <div
                  key={item.path}
                  onClick={(e) => handleItemClick(item, e)}
                  onDoubleClick={() => handleDoubleClick(item)}
                  className={`dotori-glass-card rounded-2xl p-3 flex flex-col items-center text-center cursor-pointer relative group ${
                    isSelected
                      ? 'border-pink-500/60 bg-pink-500/15 shadow-lg shadow-pink-500/10'
                      : ''
                  }`}
                >
                  {!item.isDirectory && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item);
                      }}
                      className={`absolute top-2 right-2 p-1 rounded transition ${
                        fav ? 'text-amber-400' : 'opacity-0 group-hover:opacity-100 text-gray-500 hover:text-white'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${fav ? 'fill-amber-400' : ''}`} />
                    </button>
                  )}

                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center my-2 group-hover:scale-110 transition">
                    {getFileIcon(item)}
                  </div>

                  <span className="text-xs font-semibold text-gray-200 truncate w-full px-1" title={item.name}>
                    {item.name}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 mt-1">
                    {item.isDirectory ? '폴더' : formatBytes(item.size)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="h-7 px-4 bg-[#0E0F18] border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400 shrink-0">
        <div className="flex items-center gap-3">
          <span>{sortedItems.length} {t.itemCount}</span>
          {selectedPaths.size > 0 && <span>({selectedPaths.size} {t.selectedCount})</span>}
        </div>
        <div className="truncate font-mono text-[10px]">
          {currentPath}
        </div>
      </div>

      {/* New Folder Modal */}
      {showNewFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateFolder}
            className="bg-[#12131D] border border-white/15 rounded-3xl p-6 max-w-sm w-full shadow-2xl"
          >
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-pink-400" />
              {t.newFolder}
            </h3>
            <input
              type="text"
              autoFocus
              placeholder="새 폴더 이름 입력"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-full bg-[#0A0A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-pink-500 mb-4"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowNewFolderModal(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 dotori-btn-primary rounded-xl"
              >
                {t.confirm}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

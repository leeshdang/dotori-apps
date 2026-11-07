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
  Search, 
  X, 
  Star, 
  Copy, 
  Trash2, 
  Code, 
  FileJson, 
  Image as ImageIcon, 
  Palette, 
  Link, 
  Bookmark, 
  Layers, 
  AlertTriangle,
  ArrowUpDown,
  BookOpen
} from 'lucide-react';
import { ClipItem, FilterCategory, SortOption, Language } from '../types';
import { translations } from '../i18n/translations';

interface ClipListProps {
  clips: ClipItem[];
  selectedId: string | null;
  onSelectClip: (id: string) => void;
  onTogglePin: (id: string, e: React.MouseEvent) => void;
  onCopyClip: (clip: ClipItem, e: React.MouseEvent) => void;
  onDeleteClip: (id: string, e: React.MouseEvent) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isRegexSearch: boolean;
  onToggleRegex: () => void;
  filterCategory: FilterCategory;
  onFilterChange: (cat: FilterCategory) => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
  selectedIds: Set<string>;
  onToggleSelect: (id: string, e: React.MouseEvent) => void;
  onSelectAll: () => void;
  onMergeSelected: () => void;
  onDeleteSelected: () => void;
  onPinSelected: () => void;
  lang: Language;
}

export const ClipList: React.FC<ClipListProps> = ({
  clips,
  selectedId,
  onSelectClip,
  onTogglePin,
  onCopyClip,
  onDeleteClip,
  searchQuery,
  onSearchChange,
  isRegexSearch,
  onToggleRegex,
  filterCategory,
  onFilterChange,
  sortOption,
  onSortChange,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onMergeSelected,
  onDeleteSelected,
  onPinSelected,
  lang
}) => {
  const t = translations[lang] || translations.ko;

  const filterTabs: { id: FilterCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: t.filterAll, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'pinned', label: t.filterPinned, icon: <Star className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'code', label: t.filterCode, icon: <Code className="w-3.5 h-3.5 text-indigo-400" /> },
    { id: 'json', label: t.filterJson, icon: <FileJson className="w-3.5 h-3.5 text-emerald-400" /> },
    { id: 'image', label: t.filterImage, icon: <ImageIcon className="w-3.5 h-3.5 text-pink-400" /> },
    { id: 'color', label: t.filterColor, icon: <Palette className="w-3.5 h-3.5 text-cyan-400" /> },
    { id: 'url', label: t.filterUrl, icon: <Link className="w-3.5 h-3.5 text-blue-400" /> },
    { id: 'library', label: t.filterLibrary, icon: <BookOpen className="w-3.5 h-3.5 text-purple-400" /> },
  ];

  const formatTime = (ts: number) => {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return '방금 전';
    if (mins < 60) return `${mins}분 전`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}시간 전`;
    return new Date(ts).toLocaleDateString();
  };

  const getTypeBadge = (clip: ClipItem) => {
    switch (clip.type) {
      case 'json':
        return <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-semibold">JSON</span>;
      case 'code':
        return <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 font-mono text-[10px] font-semibold">{clip.languageDetected || 'CODE'}</span>;
      case 'image':
        return <span className="px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-400 font-mono text-[10px] font-semibold">IMAGE</span>;
      case 'color':
        return <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-mono text-[10px] font-semibold">COLOR</span>;
      case 'jwt':
        return <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-mono text-[10px] font-semibold">JWT</span>;
      case 'url':
        return <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono text-[10px] font-semibold">URL</span>;
      case 'sql':
        return <span className="px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-400 font-mono text-[10px] font-semibold">SQL</span>;
      case 'shell':
        return <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-mono text-[10px] font-semibold">BASH</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded bg-slate-500/20 text-slate-400 font-mono text-[10px] font-semibold">TEXT</span>;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0E0F18]/80 border-r border-white/10 select-none overflow-hidden">
      {/* Search Bar */}
      <div className="p-3 border-b border-white/10 shrink-0 space-y-2">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-16 py-2 bg-[#12131D] border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/50 transition"
          />
          <div className="absolute right-2 flex items-center gap-1">
            <button
              onClick={onToggleRegex}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition ${
                isRegexSearch
                  ? 'bg-pink-500 text-white'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
              title="Toggle Regex Search"
            >
              .*
            </button>
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="p-1 text-slate-400 hover:text-white transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs Scrollable */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onFilterChange(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap text-xs transition shrink-0 font-medium ${
                filterCategory === tab.id
                  ? 'bg-gradient-to-r from-pink-500/25 to-indigo-500/25 text-white border border-pink-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sort & Multi-Select Bar */}
      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between text-xs text-slate-400 shrink-0 bg-[#0A0A0F]/40">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={clips.length > 0 && selectedIds.size === clips.length}
            onChange={onSelectAll}
            className="rounded bg-white/10 border-white/20 text-pink-500 focus:ring-0 cursor-pointer w-3.5 h-3.5"
          />
          <span className="text-[11px]">
            {selectedIds.size > 0 ? `${selectedIds.size}${t.selectedCount}` : `${clips.length} clips`}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="bg-transparent text-slate-300 text-[11px] focus:outline-none cursor-pointer"
          >
            <option value="newest" className="bg-[#12131D] text-white">{t.sortNewest}</option>
            <option value="oldest" className="bg-[#12131D] text-white">{t.sortOldest}</option>
            <option value="charCount" className="bg-[#12131D] text-white">{t.sortSize}</option>
            <option value="copyCount" className="bg-[#12131D] text-white">{t.sortCopies}</option>
          </select>
        </div>
      </div>

      {/* Batch Action Toolbar when items selected */}
      {selectedIds.size > 0 && (
        <div className="px-3 py-2 bg-gradient-to-r from-pink-500/15 to-indigo-500/15 border-b border-pink-500/30 flex items-center justify-between animate-in slide-in-from-top-2 duration-150 shrink-0">
          <span className="text-xs font-semibold text-pink-300">
            {selectedIds.size}{t.selectedCount}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onMergeSelected}
              className="px-2.5 py-1 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-semibold text-xs flex items-center gap-1 shadow transition"
              title={t.mergeSelected}
            >
              <Copy className="w-3 h-3" />
              <span>{t.mergeSelected}</span>
            </button>
            <button
              onClick={onPinSelected}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
              title="Pin/Unpin"
            >
              <Star className="w-3.5 h-3.5 text-amber-400" />
            </button>
            <button
              onClick={onDeleteSelected}
              className="p-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 transition"
              title={t.deleteSelected}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Clip List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {clips.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center text-slate-400 text-xs p-4">
            <Bookmark className="w-8 h-8 text-slate-500 mb-2 opacity-50" />
            <p className="font-semibold text-slate-300">클립이 비어 있습니다</p>
            <p className="text-[11px] mt-1 text-slate-400">
              텍스트나 이미지를 복사하면 여기에 자동으로 기록됩니다.
            </p>
          </div>
        ) : (
          clips.map((clip) => {
            const isSelected = selectedId === clip.id;
            const isChecked = selectedIds.has(clip.id);

            return (
              <div
                key={clip.id}
                onClick={() => onSelectClip(clip.id)}
                className={`group relative p-3 rounded-2xl cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-[#181926] border-pink-500/60 shadow-lg shadow-pink-500/10'
                    : 'bg-[#12131D]/80 hover:bg-[#151624] border-white/5 hover:border-white/15'
                }`}
              >
                {/* Card Top: Type badge, Checkbox, Time, Pin & Copy buttons */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onToggleSelect(clip.id, e as any)}
                      className="rounded bg-white/10 border-white/20 text-pink-500 focus:ring-0 cursor-pointer w-3.5 h-3.5"
                    />
                    {getTypeBadge(clip)}
                    {clip.hasSecret && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-semibold" title={t.secretDetected}>
                        <AlertTriangle className="w-3 h-3" />
                        <span>SECRET</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span>{formatTime(clip.timestamp)}</span>

                    <button
                      onClick={(e) => onTogglePin(clip.id, e)}
                      className={`p-1 rounded-md transition ${
                        clip.isPinned
                          ? 'text-amber-400 hover:text-amber-300'
                          : 'text-slate-500 hover:text-amber-400 opacity-0 group-hover:opacity-100'
                      }`}
                      title={clip.isPinned ? t.unpinBtn : t.pinBtn}
                    >
                      <Star className={`w-3.5 h-3.5 ${clip.isPinned ? 'fill-amber-400' : ''}`} />
                    </button>

                    <button
                      onClick={(e) => onCopyClip(clip, e)}
                      className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition"
                      title={t.copyBtn}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={(e) => onDeleteClip(clip.id, e)}
                      className="p-1 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition opacity-0 group-hover:opacity-100"
                      title={t.deleteBtn}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content Preview */}
                {clip.type === 'image' ? (
                  <div className="flex items-center gap-3 bg-[#0A0A0F]/60 p-2 rounded-xl border border-white/5">
                    <img
                      src={clip.content}
                      alt="Thumbnail"
                      className="w-14 h-14 object-cover rounded-lg border border-white/10 shrink-0"
                    />
                    <div className="text-xs text-slate-300">
                      <div className="font-semibold">이미지 / 스크린샷</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {clip.width && clip.height ? `${clip.width} x ${clip.height} px` : 'Image Data'}
                      </div>
                    </div>
                  </div>
                ) : clip.type === 'color' ? (
                  <div className="flex items-center gap-3 bg-[#0A0A0F]/60 p-2.5 rounded-xl border border-white/5">
                    <div
                      className="w-8 h-8 rounded-lg border border-white/20 shadow-inner shrink-0"
                      style={{ backgroundColor: clip.content }}
                    />
                    <div>
                      <span className="font-mono text-xs font-bold text-white">{clip.content}</span>
                      <div className="text-[10px] text-slate-400 uppercase">Color Code</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-200 font-mono leading-relaxed line-clamp-3 whitespace-pre-wrap break-all bg-[#0A0A0F]/50 p-2 rounded-xl border border-white/5">
                    {clip.content}
                  </div>
                )}

                {/* Tags and Note Preview */}
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    {clip.note && (
                      <span className="truncate max-w-[140px] text-indigo-300 font-sans italic">
                        📝 {clip.note}
                      </span>
                    )}
                    {clip.tags && clip.tags.slice(0, 3).map((tag, i) => (
                      <span key={i} className="px-1.5 py-0.2 rounded bg-white/5 text-slate-300 text-[10px]">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {clip.charCount} {t.chars} · {clip.lineCount} {t.lines}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

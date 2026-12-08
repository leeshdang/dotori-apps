/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ImageItem, FolderItem } from '../types/image';
import {
  LayoutGrid,
  Maximize2,
  Layers,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Folder,
  CornerLeftUp,
  HardDrive,
} from 'lucide-react';

interface ThumbnailGridViewProps {
  isActiveView?: boolean;
  images: ImageItem[];
  currentIndex: number;
  theme?: 'dotori' | 'fresh-white';
  currentFolderPath?: string | null;
  parentFolderPath?: string | null;
  subFolders?: FolderItem[];
  canGoBack?: boolean;
  canGoForward?: boolean;
  onFolderBack?: () => void;
  onFolderForward?: () => void;
  onNavigateFolder?: (path: string) => void;
  onSelectIndex: (idx: number) => void;
  onOpenSingleView: (idx: number) => void;
  onRemoveImage: (idx: number) => void;
  onDeleteImages?: (ids: string[]) => void;
  onOpenFiles: () => void;
  onOpenBatchWithSelection: (selectedIds: string[]) => void;
}

export const ThumbnailGridView: React.FC<ThumbnailGridViewProps> = ({
  isActiveView = true,
  images,
  currentIndex,
  theme = 'fresh-white',
  currentFolderPath,
  parentFolderPath,
  subFolders = [],
  canGoBack = false,
  canGoForward = false,
  onFolderBack,
  onFolderForward,
  onNavigateFolder,
  onSelectIndex,
  onOpenSingleView,
  onRemoveImage,
  onDeleteImages,
  onOpenFiles,
  onOpenBatchWithSelection,
}) => {
  const isLight = theme === 'fresh-white';
  const [thumbSize, setThumbSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [anchorIndex, setAnchorIndex] = useState<number>(currentIndex >= 0 ? currentIndex : 0);
  const [deleteConfirmIds, setDeleteConfirmIds] = useState<string[] | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const savedScrollTopRef = useRef<number>(0);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const prevActiveViewRef = useRef<boolean>(isActiveView);
  const hasNativeFs = typeof window !== 'undefined' && Boolean((window as any).dotoriNative?.openImagePathWithFolder);
  const effectiveUpTarget =
    currentFolderPath === '__DRIVES__'
      ? null
      : parentFolderPath || (hasNativeFs ? '__DRIVES__' : null);

  const breadcrumbs = React.useMemo(() => {
    if (!currentFolderPath || currentFolderPath === '__DRIVES__') return [];
    const raw = currentFolderPath.trim();
    const list: { label: string; path: string }[] = [];
    if (/^[A-Za-z]:/.test(raw)) {
      const drive = raw.slice(0, 2);
      list.push({ label: drive, path: `${drive}\\` });
      const rest = raw.slice(2).split(/[/\\]+/).filter(Boolean);
      let acc = drive;
      for (const seg of rest) {
        acc = `${acc}\\${seg}`;
        list.push({ label: seg, path: acc });
      }
    } else if (raw.startsWith('\\\\')) {
      const parts = raw.slice(2).split(/[/\\]+/).filter(Boolean);
      let acc = '\\\\';
      parts.forEach((seg, idx) => {
        acc = idx === 0 ? `\\\\${seg}` : `${acc}\\${seg}`;
        if (idx >= 1) list.push({ label: seg, path: acc });
      });
    } else {
      const parts = raw.split('/').filter(Boolean);
      let acc = '';
      for (const seg of parts) {
        acc = `${acc}/${seg}`;
        list.push({ label: seg, path: acc });
      }
    }
    return list;
  }, [currentFolderPath]);

  // Sync/prune selection when switching folders or image lists
  useEffect(() => {
    const validIds = new Set(images.map((i) => i.id));
    setCheckedIds((prev) => {
      let changed = false;
      const next = new Set<string>();
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id);
        else changed = true;
      });
      return changed ? next : prev;
    });
    setAnchorIndex((prev) =>
      images.length === 0 ? 0 : Math.min(Math.max(0, prev), images.length - 1)
    );
  }, [images]);

  // Restore scroll position and focus active image when returning from single view
  useEffect(() => {
    const wasActive = prevActiveViewRef.current;
    prevActiveViewRef.current = isActiveView;
    if (!wasActive && isActiveView) {
      const activeImg = currentIndex >= 0 && currentIndex < images.length ? images[currentIndex] : null;
      if (activeImg) {
        setAnchorIndex(currentIndex);
        setCheckedIds(new Set([activeImg.id]));
      }
      requestAnimationFrame(() => {
        const container = scrollContainerRef.current;
        if (container) {
          container.scrollTop = savedScrollTopRef.current;
        }
        if (activeImg) {
          const el = cardRefs.current[activeImg.id];
          if (el && container) {
            const cRect = container.getBoundingClientRect();
            const eRect = el.getBoundingClientRect();
            if (eRect.top < cRect.top || eRect.bottom > cRect.bottom) {
              el.scrollIntoView({ block: 'nearest' });
            }
          }
        }
      });
    }
  }, [isActiveView, currentIndex, images]);

  // Ctrl+A / Cmd+A 전체 선택 및 Delete 키 삭제 확인 지원
  useEffect(() => {
    if (!isActiveView) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (deleteConfirmIds) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setDeleteConfirmIds(null);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const ids = deleteConfirmIds;
          setDeleteConfirmIds(null);
          if (onDeleteImages) onDeleteImages(ids);
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setCheckedIds((prev) =>
          prev.size === images.length ? new Set() : new Set(images.map((i) => i.id))
        );
      } else if (e.key === 'Delete') {
        e.preventDefault();
        if (checkedIds.size > 0) {
          setDeleteConfirmIds(Array.from(checkedIds));
        } else if (currentIndex >= 0 && currentIndex < images.length) {
          setDeleteConfirmIds([images[currentIndex].id]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isActiveView, images, checkedIds, currentIndex, deleteConfirmIds, onDeleteImages]);

  const toggleCheck = (e: React.MouseEvent, id: string, idx: number) => {
    e.stopPropagation();
    setAnchorIndex(idx);
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCardClick = (e: React.MouseEvent, img: ImageItem, idx: number) => {
    onSelectIndex(idx);

    if (e.shiftKey) {
      const safeAnchor = anchorIndex >= 0 && anchorIndex < images.length ? anchorIndex : idx;
      const start = Math.min(safeAnchor, idx);
      const end = Math.max(safeAnchor, idx);
      const rangeIds = images.slice(start, end + 1).map((i) => i.id);
      if (e.ctrlKey || e.metaKey) {
        setCheckedIds((prev) => new Set([...prev, ...rangeIds]));
      } else {
        setCheckedIds(new Set(rangeIds));
      }
      return;
    }

    if (e.ctrlKey || e.metaKey) {
      setAnchorIndex(idx);
      setCheckedIds((prev) => {
        const next = new Set(prev);
        if (next.has(img.id)) next.delete(img.id);
        else next.add(img.id);
        return next;
      });
      return;
    }

    setAnchorIndex(idx);
    setCheckedIds(new Set([img.id]));
  };

  const selectAll = () => {
    if (checkedIds.size === images.length) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(images.map((i) => i.id)));
    }
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const gridCols =
    thumbSize === 'sm'
      ? 'grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9'
      : thumbSize === 'lg'
        ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
        : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6';

  return (
    <div
      className={`flex-1 h-full flex flex-col overflow-hidden select-none ${isLight ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#0A0A0F] text-neutral-100'
        }`}
    >
      {/* Top Toolbar for Thumbnail View */}
      <div
        className={`h-11 px-4 border-b flex items-center justify-between shrink-0 ${isLight
            ? 'bg-white/90 border-slate-200 text-slate-800'
            : 'bg-neutral-900/90 border-neutral-800 text-neutral-200'
          }`}
      >
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            <LayoutGrid className={`w-4 h-4 ${isLight ? 'text-indigo-600' : 'text-blue-400'}`} />
            <span>썸네일 전체 보기</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${isLight ? 'bg-slate-100 text-slate-600' : 'bg-neutral-800 text-neutral-400'
                }`}
            >
              총 {images.length}장
            </span>
          </div>

          <button
            onClick={selectAll}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-300'
              }`}
          >
            {checkedIds.size === images.length && images.length > 0 ? (
              <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
            ) : (
              <Square className="w-3.5 h-3.5" />
            )}
            <span>{checkedIds.size > 0 ? `${checkedIds.size}개 선택됨` : '전체 선택'}</span>
          </button>

          <button
            onClick={() =>
              onOpenBatchWithSelection(
                checkedIds.size > 0 ? Array.from(checkedIds) : images.map((i) => i.id)
              )
            }
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-indigo-600 text-white text-[11px] font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              {checkedIds.size > 0 ? `선택 ${checkedIds.size}장 일괄 편집` : '전체 일괄 편집'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {/* Card Size Toggle */}
          <div
            className={`flex items-center rounded-lg p-0.5 border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-neutral-800 border-neutral-700'
              }`}
          >
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => setThumbSize(sz)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${thumbSize === sz
                    ? isLight
                      ? 'bg-white text-indigo-600 shadow-sm font-bold'
                      : 'bg-neutral-700 text-white font-bold'
                    : isLight
                      ? 'text-slate-500 hover:text-slate-800'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
              >
                {sz === 'sm' ? '작게' : sz === 'md' ? '보통' : '크게'}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenFiles}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${isLight
                ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-200'
              }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>사진 추가</span>
          </button>

          <button
            onClick={() => onOpenSingleView(currentIndex)}
            title="단일 사진 보기 (Enter / 더블클릭)"
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border ${isLight
                ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                : 'bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border-blue-500/30'
              }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>크게 보기 (Enter)</span>
          </button>
        </div>
      </div>

      {/* Sticky Folder Navigation Header / Breadcrumbs & Folder Cards (Fixed above scroll grid) */}
      <div
        className={`px-4 sm:px-6 py-3 border-b shrink-0 space-y-2 ${isLight
            ? 'bg-white/85 border-slate-200 text-slate-800'
            : 'bg-neutral-900/75 border-neutral-800 text-neutral-200'
          }`}
      >
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-500 dark:text-neutral-400 flex-wrap">
            {currentFolderPath === '__DRIVES__' ? (
              <HardDrive className="w-4 h-4 text-indigo-500 shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-amber-500 shrink-0" />
            )}
            <span className="shrink-0">{currentFolderPath === '__DRIVES__' ? '내 PC (드라이브)' : '폴더 탐색'}</span>
            {currentFolderPath && currentFolderPath !== '__DRIVES__' ? (
              <div className="flex items-center flex-wrap gap-0.5 font-mono text-[11px]" title={currentFolderPath}>
                {hasNativeFs && onNavigateFolder && (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigateFolder('__DRIVES__')}
                      className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${isLight
                          ? 'hover:bg-indigo-50 hover:text-indigo-600 text-slate-500'
                          : 'hover:bg-neutral-800 hover:text-blue-400 text-neutral-400'
                        }`}
                      title="내 PC (드라이브 목록)로 이동"
                    >
                      내 PC
                    </button>
                    <span className="opacity-45 select-none">/</span>
                  </>
                )}
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={crumb.path}>
                      {idx > 0 && <span className="opacity-45 select-none">/</span>}
                      <button
                        type="button"
                        disabled={isLast || !onNavigateFolder}
                        onClick={() => onNavigateFolder && !isLast && onNavigateFolder(crumb.path)}
                        title={isLast ? crumb.path : `폴더로 이동: ${crumb.path}`}
                        className={`px-1.5 py-0.5 rounded transition-colors ${isLast
                            ? isLight
                              ? 'text-slate-900 font-bold cursor-default'
                              : 'text-white font-bold cursor-default'
                            : isLight
                              ? 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:underline cursor-pointer'
                              : 'text-neutral-300 hover:bg-neutral-800 hover:text-blue-400 hover:underline cursor-pointer'
                          }`}
                      >
                        {crumb.label}
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            ) : !currentFolderPath ? (
              <span className="text-[11px] opacity-65">(샘플 갤러리)</span>
            ) : null}
          </div>
        </div>

        {(effectiveUpTarget || (subFolders && subFolders.length > 0)) && (
          <div className="flex flex-wrap gap-2 items-center max-h-24 overflow-y-auto">
            {effectiveUpTarget && onNavigateFolder && (
              <button
                onClick={() => onNavigateFolder(effectiveUpTarget)}
                title={
                  effectiveUpTarget === '__DRIVES__'
                    ? '내 PC (전체 드라이브 목록)로 이동'
                    : `상위 폴더로 이동: ${effectiveUpTarget}`
                }
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all shadow-sm cursor-pointer ${
                  isLight
                    ? 'bg-amber-50/80 hover:bg-amber-100/90 border-amber-200 text-amber-900'
                    : 'bg-amber-950/30 hover:bg-amber-900/40 border-amber-800/50 text-amber-300'
                }`}
              >
                <CornerLeftUp className="w-3.5 h-3.5 text-amber-500" />
                <span>{effectiveUpTarget === '__DRIVES__' ? '.. (내 PC / 드라이브)' : '.. (상위 폴더)'}</span>
              </button>
            )}

            {subFolders && subFolders.map((sub) => (
              <button
                key={sub.path}
                onClick={() => onNavigateFolder && onNavigateFolder(sub.path)}
                title={`열기: ${sub.path}`}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all shadow-sm cursor-pointer ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-amber-300 text-slate-800'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-700 hover:border-amber-500/50 text-neutral-200'
                }`}
              >
                {currentFolderPath === '__DRIVES__' ? (
                  <HardDrive className="w-3.5 h-3.5 text-indigo-500" />
                ) : (
                  <Folder className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
                )}
                <span className="truncate max-w-[180px]">{sub.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Scrollable Grid */}
      <div
        ref={scrollContainerRef}
        onScroll={(e) => {
          savedScrollTopRef.current = e.currentTarget.scrollTop;
        }}
        className="flex-1 overflow-y-auto p-4 sm:p-6"
      >

        {images.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center gap-3 text-sm opacity-60">
            <LayoutGrid className="w-12 h-12" />
            <p>
              {currentFolderPath === '__DRIVES__'
                ? '이동할 드라이브를 선택하세요.'
                : '표시할 이미지가 없습니다. 상위 또는 다른 폴더를 선택하거나 파일을 열어주세요.'}
            </p>
          </div>
        ) : (
          <div className={`grid ${gridCols} gap-4`}>
            {images.map((img, idx) => {
              const isActive = idx === currentIndex;
              const isChecked = checkedIds.has(img.id);

              return (
                <div
                  key={img.id}
                  ref={(el) => {
                    cardRefs.current[img.id] = el;
                  }}
                  onClick={(e) => handleCardClick(e, img, idx)}
                  onDoubleClick={() => onOpenSingleView(idx)}
                  title="클릭: 선택 · Shift+클릭: 범위 선택 · Ctrl+클릭: 개별 선택 · 더블클릭: 크게 보기"
                  className={`group relative rounded-xl overflow-hidden border transition-all cursor-pointer flex flex-col ${isChecked
                      ? isLight
                        ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/40 shadow-lg'
                        : 'bg-neutral-900 border-blue-500 ring-2 ring-blue-500/45 shadow-xl'
                      : isActive
                        ? isLight
                          ? 'bg-white border-indigo-400 ring-1 ring-indigo-400/30 shadow-md'
                          : 'bg-neutral-900 border-blue-400/70 ring-1 ring-blue-400/30 shadow-lg'
                        : isLight
                          ? 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'
                          : 'bg-neutral-900/80 border-neutral-800 hover:border-neutral-600'
                    }`}
                >
                  {/* Thumbnail Box */}
                  <div
                    className={`relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center ${isLight ? 'bg-slate-100' : 'bg-neutral-950'
                      }`}
                  >
                    <img
                      src={img.src}
                      alt={img.name}
                      loading="lazy"
                      className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />

                    {/* Checkbox overlay top-left */}
                    <button
                      onClick={(e) => toggleCheck(e, img.id, idx)}
                      title="일괄 편집 대상 선택"
                      className={`absolute top-2 left-2 p-1 rounded-md shadow-sm transition-opacity cursor-pointer ${isChecked
                          ? 'bg-indigo-600 text-white opacity-100'
                          : 'bg-black/50 text-white opacity-0 group-hover:opacity-100'
                        }`}
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>

                    {/* Remove button top-right */}
                    {images.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveImage(idx);
                        }}
                        title="목록에서 제거"
                        className="absolute top-2 right-2 p-1 rounded-md bg-black/50 hover:bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Format Pill */}
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/65 text-white text-[9px] font-mono">
                      {img.format}
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="p-2.5 flex flex-col gap-0.5">
                    <div
                      className={`text-xs font-semibold truncate ${isLight ? 'text-slate-800' : 'text-neutral-200'
                        }`}
                      title={img.name}
                    >
                      {img.name}
                    </div>
                    <div
                      className={`text-[10px] font-mono flex items-center justify-between ${isLight ? 'text-slate-500' : 'text-neutral-400'
                        }`}
                    >
                      <span>
                        {img.width}×{img.height}
                      </span>
                      <span>{formatSize(img.sizeBytes)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmIds && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteConfirmIds(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-xl border shadow-2xl p-5 space-y-4 ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : 'bg-neutral-900 border-neutral-700 text-neutral-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-red-500/15 text-red-500">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">이미지 삭제 확인</h3>
                <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                  선택한 {deleteConfirmIds.length}개의 이미지를 삭제하시겠습니까?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmIds(null)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                    : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-300'
                }`}
              >
                취소 (ESC)
              </button>
              <button
                onClick={() => {
                  const ids = deleteConfirmIds;
                  setDeleteConfirmIds(null);
                  if (onDeleteImages) onDeleteImages(ids);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer shadow-sm"
              >
                삭제 (Enter)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


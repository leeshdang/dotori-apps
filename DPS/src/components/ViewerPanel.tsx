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

import React, { useEffect, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Search,
  Bookmark,
  LayoutGrid,
  Columns2,
  ScrollText,
  FileText,
  Printer,
  Copy,
  Check,
  Moon,
  Sun,
  Maximize2,
  Plus,
  Trash2,
  FilePlus2,
  FolderOpen,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { AppTheme, BookmarkNode, Language, LoadedFile, PDFPageInfo, SidebarMode, ViewMode } from '../types';
import { extractPdfTextByPage, getPdfOutline, renderHighResPageDataUrl } from '../utils/pdfEngine';

interface ViewerPanelProps {
  pages: PDFPageInfo[];
  loadedFiles: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  onOpenNewPdfModal: () => void;
  onOpenFilesClick: () => void;
}

export const ViewerPanel: React.FC<ViewerPanelProps> = ({
  pages,
  loadedFiles,
  theme,
  onOpenNewPdfModal,
  onOpenFilesClick,
}) => {
  const isLight = theme === 'fresh-white';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>('thumbnails');
  const [zoom, setZoom] = useState(1.0);
  const [invertNightMode, setInvertNightMode] = useState(false);

  const [hiResCache, setHiResCache] = useState<Record<string, string>>({});
  const [outline, setOutline] = useState<BookmarkNode[]>([]);
  const [userBookmarks, setUserBookmarks] = useState<Array<{ title: string; pageIndex: number }>>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageTexts, setPageTexts] = useState<Array<{ pageNumber: number; text: string }>>([]);
  const [copiedPageText, setCopiedPageText] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentIndex >= pages.length && pages.length > 0) {
      setCurrentIndex(pages.length - 1);
    }
  }, [pages.length, currentIndex]);

  // Extract outline & text index whenever loadedFiles change
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (loadedFiles.length === 0) {
        setOutline([]);
        setPageTexts([]);
        setHiResCache({});
        return;
      }
      const firstFile = loadedFiles[0];
      const [out, textsList] = await Promise.all([
        getPdfOutline(firstFile.data, firstFile.password),
        (async () => {
          const allTexts: Array<{ pageNumber: number; text: string }> = [];
          let globalIdx = 1;
          for (const f of loadedFiles) {
            try {
              const res = await extractPdfTextByPage(f.data, f.password);
              for (const r of res) {
                allTexts.push({ pageNumber: globalIdx++, text: r.text });
              }
            } catch {
              // ignore file text failure
            }
          }
          return allTexts;
        })(),
      ]);
      if (!cancelled) {
        setOutline(out);
        setPageTexts(textsList);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadedFiles]);

  // High-res page render for current visible pages
  useEffect(() => {
    let cancelled = false;
    const indicesToRender: number[] = [];
    if (viewMode === 'single') {
      indicesToRender.push(currentIndex);
    } else if (viewMode === 'two-page') {
      indicesToRender.push(currentIndex);
      if (currentIndex + 1 < pages.length) indicesToRender.push(currentIndex + 1);
    } else {
      for (let i = Math.max(0, currentIndex - 1); i <= Math.min(pages.length - 1, currentIndex + 3); i++) {
        indicesToRender.push(i);
      }
    }

    (async () => {
      for (const idx of indicesToRender) {
        const pg = pages[idx];
        if (!pg || hiResCache[pg.id]) continue;
        const file = loadedFiles.find((f) => f.id === pg.fileId);
        if (!file) continue;
        try {
          const res = await renderHighResPageDataUrl(file.data, pg.originalPageIndex + 1, 1.8, file.password);
          if (!cancelled) {
            setHiResCache((prev) => ({ ...prev, [pg.id]: res.dataUrl }));
          }
        } catch {
          // fallback stays on thumbnailUrl
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentIndex, viewMode, pages, loadedFiles, hiResCache]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setCurrentIndex((p) => Math.min(pages.length - 1, p + (viewMode === 'two-page' ? 2 : 1)));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setCurrentIndex((p) => Math.max(0, p - (viewMode === 'two-page' ? 2 : 1)));
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pages.length, viewMode]);

  const searchMatches = searchQuery.trim()
    ? pageTexts
        .filter((pt) => pt.text.toLowerCase().includes(searchQuery.trim().toLowerCase()))
        .map((pt) => {
          const idx = pt.text.toLowerCase().indexOf(searchQuery.trim().toLowerCase());
          const start = Math.max(0, idx - 25);
          const snippet = pt.text.slice(start, start + 80).replace(/\s+/g, ' ');
          return { pageNumber: pt.pageNumber, snippet };
        })
    : [];

  const currentPage = pages[currentIndex];
  const currentTextEntry = pageTexts[currentIndex];

  const handleCopyCurrentText = async () => {
    const txt = currentTextEntry?.text || '';
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedPageText(true);
      setTimeout(() => setCopiedPageText(false), 1800);
    } catch {
      alert('클립보드 복사 실패');
    }
  };

  const handleAddBookmark = () => {
    if (!currentPage) return;
    const label = `${currentIndex + 1}페이지 (${currentPage.fileName})`;
    if (!userBookmarks.some((b) => b.pageIndex === currentIndex)) {
      setUserBookmarks((prev) => [...prev, { title: label, pageIndex: currentIndex }]);
      setSidebarOpen(true);
      setSidebarMode('bookmarks');
    }
  };

  const handlePrint = async () => {
    if (loadedFiles.length === 0) return;
    const firstFile = loadedFiles[0];
    const imgs: string[] = [];
    for (let i = 0; i < pages.length; i++) {
      const pg = pages[i];
      if (hiResCache[pg.id]) {
        imgs.push(hiResCache[pg.id]);
      } else {
        const f = loadedFiles.find((lf) => lf.id === pg.fileId) || firstFile;
        const r = await renderHighResPageDataUrl(f.data, pg.originalPageIndex + 1, 1.8, f.password);
        imgs.push(r.dataUrl);
      }
    }
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      window.print();
      return;
    }
    win.document.write(
      `<!DOCTYPE html><html><head><title>${firstFile.name}</title><style>@page{margin:0;}body{margin:0;background:#fff;}img{width:100%;height:auto;display:block;page-break-after:always;}</style></head><body>${imgs
        .map((src) => `<img src="${src}"/>`)
        .join('')}</body></html>`
    );
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 350);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const toolbarCls = isLight
    ? 'bg-white/95 border-slate-200 text-slate-800'
    : 'bg-[#12131D]/90 border-white/10 text-gray-200';
  const btnCls = isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200';

  return (
    <div ref={containerRef} className="flex flex-col h-full gap-2.5 overflow-hidden">
      {/* Top Reader Ribbon */}
      <div className={`p-2 rounded-2xl border backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 shrink-0 ${toolbarCls}`}>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-2 rounded-xl transition cursor-pointer ${btnCls}`}
            title="사이드바 토글"
          >
            {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          </button>

          <button
            onClick={onOpenFilesClick}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              isLight ? 'border-slate-200 hover:bg-slate-100' : 'border-white/10 hover:bg-white/10'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5 text-sky-400" />
            <span>열기</span>
          </button>

          <button
            onClick={onOpenNewPdfModal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-pink-500 border border-pink-500/30 hover:opacity-90 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>새 PDF</span>
          </button>

          <div className={`h-5 w-px mx-1 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />

          {/* Page Navigation */}
          <button
            disabled={currentIndex <= 0}
            onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
            className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${btnCls}`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1 text-xs font-mono">
            <input
              type="number"
              min={1}
              max={Math.max(1, pages.length)}
              value={pages.length > 0 ? currentIndex + 1 : 0}
              onChange={(e) => {
                const v = Math.max(1, Math.min(pages.length, Number(e.target.value) || 1));
                setCurrentIndex(v - 1);
              }}
              className={`w-12 text-center py-1 rounded-lg border text-xs font-bold outline-none ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white'
              }`}
            />
            <span className="opacity-60">/ {pages.length}</span>
          </div>
          <button
            disabled={currentIndex >= pages.length - 1}
            onClick={() => setCurrentIndex((p) => Math.min(pages.length - 1, p + 1))}
            className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${btnCls}`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className={`h-5 w-px mx-1 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />

          {/* View Modes */}
          <div className={`flex items-center p-0.5 rounded-xl ${isLight ? 'bg-slate-100' : 'bg-black/30'}`}>
            {(
              [
                ['single', FileText, '단일 페이지'],
                ['continuous', ScrollText, '연속 보기'],
                ['two-page', Columns2, '2페이지 양면'],
              ] as const
            ).map(([m, Icon, tip]) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                title={tip}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  viewMode === m ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{tip}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Zoom & Utility Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))} className={`p-1.5 rounded-lg cursor-pointer ${btnCls}`} title="축소 (-)">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(1.0)}
            className={`px-2 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
              isLight ? 'bg-slate-100 text-slate-700' : 'bg-white/5 text-gray-200'
            }`}
            title="100% 실제 크기"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))} className={`p-1.5 rounded-lg cursor-pointer ${btnCls}`} title="확대 (+)">
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className={`h-5 w-px mx-1 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />

          <button
            onClick={handleCopyCurrentText}
            disabled={!currentTextEntry?.text}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-40 ${btnCls}`}
            title="현재 페이지 텍스트 복사"
          >
            {copiedPageText ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedPageText ? '복사됨' : '텍스트 복사'}</span>
          </button>

          <button
            onClick={handleAddBookmark}
            className={`p-1.5 rounded-xl cursor-pointer ${btnCls}`}
            title="현재 페이지 책갈피 추가"
          >
            <Bookmark className="w-4 h-4 text-amber-400" />
          </button>

          <button
            onClick={() => setInvertNightMode(!invertNightMode)}
            className={`p-1.5 rounded-xl cursor-pointer ${
              invertNightMode ? 'bg-indigo-500 text-white' : btnCls
            }`}
            title="야간 읽기 모드 (색상 반전)"
          >
            {invertNightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button onClick={toggleFullscreen} className={`p-1.5 rounded-xl cursor-pointer ${btnCls}`} title="전체화면">
            <Maximize2 className="w-4 h-4" />
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>인쇄</span>
          </button>
        </div>
      </div>

      {/* Main Viewer Body */}
      <div className="flex-1 min-h-0 flex gap-3 overflow-hidden">
        {/* Left Navigation Sidebar */}
        {sidebarOpen && (
          <div className={`w-60 shrink-0 rounded-2xl border backdrop-blur-xl flex flex-col overflow-hidden ${toolbarCls}`}>
            <div className={`grid grid-cols-3 p-1 gap-1 border-b ${isLight ? 'border-slate-200 bg-slate-50' : 'border-white/10 bg-black/20'}`}>
              {(
                [
                  ['thumbnails', LayoutGrid, '목록'],
                  ['bookmarks', Bookmark, '책갈피'],
                  ['search', Search, '검색'],
                ] as const
              ).map(([mode, Icon, label]) => (
                <button
                  key={mode}
                  onClick={() => setSidebarMode(mode)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition ${
                    sidebarMode === mode
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {sidebarMode === 'thumbnails' &&
                pages.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-full p-2 rounded-xl border text-center transition cursor-pointer ${
                      idx === currentIndex
                        ? 'border-pink-500 ring-2 ring-pink-500/40 bg-pink-500/10'
                        : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <img
                      src={p.thumbnailUrl}
                      alt={`Page ${idx + 1}`}
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                      className="max-h-32 mx-auto rounded shadow-sm object-contain bg-white"
                    />
                    <div className="text-[11px] font-mono font-bold mt-1.5 opacity-80">{idx + 1}</div>
                  </button>
                ))}

              {sidebarMode === 'bookmarks' && (
                <div className="space-y-2">
                  <button
                    onClick={handleAddBookmark}
                    className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-pink-500/15 text-pink-500 border border-pink-500/30 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>현재 페이지 책갈피 추가</span>
                  </button>

                  {userBookmarks.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold opacity-60 px-1">내 책갈피</div>
                      {userBookmarks.map((bm, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center justify-between p-2 rounded-xl text-xs ${
                            isLight ? 'bg-slate-100' : 'bg-white/5'
                          }`}
                        >
                          <button
                            onClick={() => setCurrentIndex(bm.pageIndex)}
                            className="text-left truncate flex-1 font-medium cursor-pointer"
                          >
                            {bm.title}
                          </button>
                          <button
                            onClick={() => setUserBookmarks((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1 text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-[10px] font-bold opacity-60 px-1 pt-1">PDF 목차 (Outline)</div>
                  {outline.length === 0 ? (
                    <div className="text-xs opacity-50 p-2">내장된 목차가 없습니다.</div>
                  ) : (
                    outline.map((item, i) => (
                      <button
                        key={i}
                        onClick={() => item.pageIndex !== null && setCurrentIndex(item.pageIndex)}
                        className={`w-full text-left p-2 rounded-xl text-xs truncate cursor-pointer ${btnCls}`}
                      >
                        • {item.title} {item.pageIndex !== null ? `(${item.pageIndex + 1}p)` : ''}
                      </button>
                    ))
                  )}
                </div>
              )}

              {sidebarMode === 'search' && (
                <div className="space-y-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 opacity-50" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="문서 본문 검색..."
                      className={`w-full pl-8 pr-2.5 py-2 rounded-xl text-xs border outline-none ${
                        isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white'
                      }`}
                    />
                  </div>
                  {searchQuery.trim() && (
                    <div className="text-[11px] font-semibold opacity-70">
                      검색 결과: {searchMatches.length}개 페이지 일치
                    </div>
                  )}
                  <div className="space-y-1.5">
                    {searchMatches.map((m) => (
                      <button
                        key={m.pageNumber}
                        onClick={() => setCurrentIndex(m.pageNumber - 1)}
                        className={`w-full text-left p-2 rounded-xl border text-xs cursor-pointer transition ${
                          isLight ? 'bg-slate-50 border-slate-200 hover:border-indigo-400' : 'bg-white/5 border-white/10 hover:border-pink-400'
                        }`}
                      >
                        <div className="font-bold text-pink-500 text-[11px] mb-0.5">{m.pageNumber} 페이지</div>
                        <div className="text-[11px] opacity-80 line-clamp-2">...{m.snippet}...</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Canvas Scroll Area */}
        <div
          className={`flex-1 rounded-2xl border overflow-auto p-6 flex flex-col items-center gap-6 ${
            isLight ? 'bg-slate-200/70 border-slate-200' : 'bg-[#07070B] border-white/10'
          }`}
        >
          {viewMode === 'continuous' &&
            pages.map((p, idx) => (
              <div
                key={p.id}
                onClick={() => setCurrentIndex(idx)}
                style={{ width: `${Math.round(620 * zoom)}px` }}
                className={`relative rounded-lg shadow-2xl overflow-hidden bg-white transition-transform shrink-0 ${
                  idx === currentIndex ? 'ring-2 ring-pink-500' : ''
                }`}
              >
                <img
                  src={hiResCache[p.id] || p.thumbnailUrl}
                  alt={`Page ${idx + 1}`}
                  style={{
                    transform: `rotate(${p.rotation}deg)`,
                    filter: invertNightMode ? 'invert(0.92) hue-rotate(180deg)' : 'none',
                  }}
                  className="w-full h-auto block select-none"
                />
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 text-white font-mono text-[10px]">
                  {idx + 1} / {pages.length}
                </div>
              </div>
            ))}

          {viewMode === 'single' && currentPage && (
            <div
              style={{ width: `${Math.round(660 * zoom)}px` }}
              className="rounded-lg shadow-2xl overflow-hidden bg-white shrink-0"
            >
              <img
                src={hiResCache[currentPage.id] || currentPage.thumbnailUrl}
                alt={`Page ${currentIndex + 1}`}
                style={{
                  transform: `rotate(${currentPage.rotation}deg)`,
                  filter: invertNightMode ? 'invert(0.92) hue-rotate(180deg)' : 'none',
                }}
                className="w-full h-auto block select-none"
              />
            </div>
          )}

          {viewMode === 'two-page' && (
            <div className="flex items-start justify-center gap-4 shrink-0">
              {[pages[currentIndex], pages[currentIndex + 1]]
                .filter(Boolean)
                .map((pg, offset) => (
                  <div
                    key={pg.id}
                    style={{ width: `${Math.round(480 * zoom)}px` }}
                    className="rounded-lg shadow-2xl overflow-hidden bg-white shrink-0"
                  >
                    <img
                      src={hiResCache[pg.id] || pg.thumbnailUrl}
                      alt={`Page ${currentIndex + offset + 1}`}
                      style={{
                        transform: `rotate(${pg.rotation}deg)`,
                        filter: invertNightMode ? 'invert(0.92) hue-rotate(180deg)' : 'none',
                      }}
                      className="w-full h-auto block select-none"
                    />
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

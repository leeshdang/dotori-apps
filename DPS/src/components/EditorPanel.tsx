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
  MousePointer2,
  Type,
  Eraser,
  Highlighter,
  Underline,
  Strikethrough,
  StickyNote,
  Pen,
  Square,
  Circle,
  Minus,
  MoveUpRight,
  Image as ImageIcon,
  Link2,
  Stamp,
  Undo2,
  Redo2,
  Trash2,
  Download,
  CheckCircle2,
  Layers,
  PenTool,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  AppTheme,
  BackgroundConfig,
  EditorAnnotation,
  EditorToolType,
  HeaderFooterConfig,
  Language,
  LoadedFile,
  PDFPageInfo,
  WatermarkConfig,
} from '../types';
import {
  applyRichEditorToPdf,
  downloadFile,
  exportModifiedPagesPdf,
  renderHighResPageDataUrl,
} from '../utils/pdfEngine';

interface EditorPanelProps {
  pages: PDFPageInfo[];
  loadedFiles: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  onApplyEditedPdf: (newPdfBytes: Uint8Array) => Promise<void>;
}

function generatePresetStampDataUrl(label: string, color: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 140;
  const ctx = canvas.getContext('2d')!;
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 404, 124);
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 384, 104);
  ctx.fillStyle = color;
  ctx.font = 'bold 38px "Malgun Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 210, 58);
  ctx.font = 'bold 20px monospace';
  ctx.fillText(new Date().toISOString().slice(0, 10), 210, 100);
  return canvas.toDataURL('image/png');
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
  pages,
  loadedFiles,
  theme,
  onApplyEditedPdf,
}) => {
  const isLight = theme === 'fresh-white';

  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [tool, setTool] = useState<EditorToolType>('text');
  const [annotations, setAnnotations] = useState<EditorAnnotation[]>([]);
  const [undoStack, setUndoStack] = useState<EditorAnnotation[][]>([]);
  const [redoStack, setRedoStack] = useState<EditorAnnotation[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const inlineTextareaRef = useRef<HTMLTextAreaElement>(null);
  const dragMovedRef = useRef(false);
  const wasSelectedBeforeClickRef = useRef(false);

  // Tool Defaults
  const [textInput, setTextInput] = useState('여기에 텍스트 입력');
  const [fontSize, setFontSize] = useState(15);
  const [bold, setBold] = useState(false);
  const [color, setColor] = useState('#EC4899');
  const [fillBg, setFillBg] = useState('#FFFFFF');
  const [opacity, setOpacity] = useState(0.95);
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [linkType, setLinkType] = useState<'url' | 'page'>('url');
  const [linkUrl, setLinkUrl] = useState('https://dotoritools.com');
  const [linkPageNum, setLinkPageNum] = useState(1);

  // Decorators (Watermark / Header & Footer / Background)
  const [showDecoratorModal, setShowDecoratorModal] = useState(false);
  const [watermark, setWatermark] = useState<WatermarkConfig>({
    enabled: false,
    mode: 'text',
    text: '대외비 (CONFIDENTIAL)',
    opacity: 0.25,
    fontSize: 44,
    angle: 45,
    color: '#64748B',
    tiled: false,
  });
  const [headerFooter, setHeaderFooter] = useState<HeaderFooterConfig>({
    enabled: false,
    headerLeft: '',
    headerCenter: 'Dotori PDF Studio Document',
    headerRight: '{date}',
    footerLeft: '',
    footerCenter: '- {page} / {total} -',
    footerRight: '',
    startNumber: 1,
    fontSize: 10,
    color: '#475569',
  });
  const [background, setBackground] = useState<BackgroundConfig>({
    enabled: false,
    color: '#FEFCE8',
    opacity: 0.25,
  });

  // Stamp & Signature modal
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isSigDrawing, setIsSigDrawing] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // High-res page cache
  const [hiResUrl, setHiResUrl] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  // Drag / Draw state
  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    mode: 'create' | 'move' | 'resize';
    startX: number;
    startY: number;
    draft?: EditorAnnotation;
    origAnn?: EditorAnnotation;
  } | null>(null);

  const activePage = pages[selectedPageIdx] || pages[0];

  useEffect(() => {
    if (!editingId) return;
    const focusTimer = setTimeout(() => {
      const el = inlineTextareaRef.current;
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    }, 0);
    return () => clearTimeout(focusTimer);
  }, [editingId]);

  useEffect(() => {
    if (selectedPageIdx >= pages.length && pages.length > 0) {
      setSelectedPageIdx(pages.length - 1);
    }
  }, [pages.length, selectedPageIdx]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!activePage) return;
      const f = loadedFiles.find((lf) => lf.id === activePage.fileId);
      if (!f) return;
      try {
        const res = await renderHighResPageDataUrl(f.data, activePage.originalPageIndex + 1, 1.8, f.password);
        if (!cancelled) setHiResUrl(res.dataUrl);
      } catch {
        if (!cancelled) setHiResUrl(activePage.thumbnailUrl);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activePage, loadedFiles]);

  const commitAnnotations = (updater: (prev: EditorAnnotation[]) => EditorAnnotation[]) => {
    setUndoStack((u) => [...u.slice(-25), annotations]);
    setRedoStack([]);
    setAnnotations(updater);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, annotations]);
    setUndoStack((u) => u.slice(0, -1));
    setAnnotations(prev);
    setSelectedId(null);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, annotations]);
    setRedoStack((r) => r.slice(0, -1));
    setAnnotations(next);
  };

  const toPct = (clientX: number, clientY: number) => {
    const rect = canvasBoxRef.current!.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasBoxRef.current) return;
    const pt = toPct(e.clientX, e.clientY);

    if (tool === 'select') {
      setSelectedId(null);
      setEditingId(null);
      return;
    }

    if (tool === 'image') {
      imageInputRef.current?.click();
      return;
    }

    if (tool === 'stamp') {
      setShowSignatureModal(true);
      return;
    }

    const id = 'ann_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);

    if (tool === 'text' || tool === 'replace-text' || tool === 'note' || tool === 'link') {
      const initialText =
        tool === 'note'
          ? ''
          : tool === 'link'
          ? linkType === 'url'
            ? linkUrl
            : `${linkPageNum}페이지로 이동`
          : textInput === '여기에 텍스트 입력'
          ? ''
          : textInput;
      const newAnn: EditorAnnotation = {
        id,
        pageIndex: selectedPageIdx,
        type: tool,
        x: Math.min(72, pt.x),
        y: Math.min(86, pt.y),
        width: tool === 'note' ? 24 : tool === 'link' ? 26 : 32,
        height: tool === 'note' ? 12 : tool === 'link' ? 6 : 8,
        text: initialText,
        fontSize,
        bold,
        color: tool === 'note' ? '#F59E0B' : tool === 'link' ? '#2563EB' : tool === 'text' || tool === 'replace-text' ? (color === '#EC4899' ? '#0F172A' : color) : color,
        bgColor: tool === 'replace-text' ? fillBg : tool === 'text' ? 'transparent' : fillBg,
        opacity: 1,
        linkType,
        linkUrl,
        linkPageIndex: linkPageNum,
      };
      commitAnnotations((prev) => [...prev, newAnn]);
      setSelectedId(id);
      if (tool === 'text' || tool === 'replace-text' || tool === 'note') {
        setEditingId(id);
      } else {
        setEditingId(null);
      }
      setTool('select');
      return;
    }

    if (tool === 'pen') {
      const draft: EditorAnnotation = {
        id,
        pageIndex: selectedPageIdx,
        type: 'pen',
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        color,
        strokeWidth,
        opacity,
        points: [pt],
      };
      setDragState({ mode: 'create', startX: pt.x, startY: pt.y, draft });
      return;
    }

    // Drag-to-draw area tools: highlight, underline, strikeout, rect, circle, line, arrow
    const draft: EditorAnnotation = {
      id,
      pageIndex: selectedPageIdx,
      type: tool,
      x: pt.x,
      y: pt.y,
      width: 2,
      height: tool === 'highlight' || tool === 'underline' || tool === 'strikeout' ? 3 : 2,
      color: tool === 'highlight' ? '#FACC15' : color,
      bgColor: 'transparent',
      opacity: tool === 'highlight' ? 0.42 : opacity,
      strokeWidth,
    };
    setDragState({ mode: 'create', startX: pt.x, startY: pt.y, draft });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState || !canvasBoxRef.current) return;
    const pt = toPct(e.clientX, e.clientY);

    if (dragState.mode === 'create' && dragState.draft) {
      if (dragState.draft.type === 'pen') {
        setDragState({
          ...dragState,
          draft: {
            ...dragState.draft,
            points: [...(dragState.draft.points || []), pt],
          },
        });
      } else if (dragState.draft.type === 'line' || dragState.draft.type === 'arrow') {
        setDragState({
          ...dragState,
          draft: {
            ...dragState.draft,
            x: dragState.startX,
            y: dragState.startY,
            width: pt.x - dragState.startX,
            height: pt.y - dragState.startY,
          },
        });
      } else {
        const minX = Math.min(dragState.startX, pt.x);
        const minY = Math.min(dragState.startY, pt.y);
        const w = Math.max(2, Math.abs(pt.x - dragState.startX));
        const h = Math.max(2, Math.abs(pt.y - dragState.startY));
        setDragState({
          ...dragState,
          draft: { ...dragState.draft, x: minX, y: minY, width: w, height: h },
        });
      }
    } else if (dragState.mode === 'move' && dragState.origAnn) {
      const dx = pt.x - dragState.startX;
      const dy = pt.y - dragState.startY;
      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        dragMovedRef.current = true;
      }
      const orig = dragState.origAnn;
      setAnnotations((prev) =>
        prev.map((a) =>
          a.id === orig.id
            ? { ...a, x: Math.max(0, Math.min(96, orig.x + dx)), y: Math.max(0, Math.min(96, orig.y + dy)) }
            : a
        )
      );
    } else if (dragState.mode === 'resize' && dragState.origAnn) {
      const dx = pt.x - dragState.startX;
      const dy = pt.y - dragState.startY;
      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        dragMovedRef.current = true;
      }
      const orig = dragState.origAnn;
      setAnnotations((prev) =>
        prev.map((a) =>
          a.id === orig.id
            ? { ...a, width: Math.max(3, orig.width + dx), height: Math.max(2, orig.height + dy) }
            : a
        )
      );
    }
  };

  const handleCanvasMouseUp = () => {
    if (!dragState) return;
    if (dragState.mode === 'create' && dragState.draft) {
      const finalized = dragState.draft;
      commitAnnotations((prev) => [...prev, finalized]);
      setSelectedId(finalized.id);
    }
    setDragState(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const id = 'ann_img_' + Date.now();
      commitAnnotations((prev) => [
        ...prev,
        {
          id,
          pageIndex: selectedPageIdx,
          type: 'image',
          x: 25,
          y: 25,
          width: 28,
          height: 20,
          color: '#EC4899',
          imageDataUrl: dataUrl,
          opacity: 1,
        },
      ]);
      setSelectedId(id);
      setTool('select');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const addStampDataUrl = (dataUrl: string) => {
    const id = 'ann_stamp_' + Date.now();
    commitAnnotations((prev) => [
      ...prev,
      {
        id,
        pageIndex: selectedPageIdx,
        type: 'stamp',
        x: 62,
        y: 72,
        width: 24,
        height: 10,
        color: '#DC2626',
        imageDataUrl: dataUrl,
        opacity: 0.95,
      },
    ]);
    setSelectedId(id);
    setTool('select');
    setShowSignatureModal(false);
  };

  const selectedAnn = annotations.find((a) => a.id === selectedId);
  const updateSelectedAnn = (patch: Partial<EditorAnnotation>) => {
    if (!selectedId) return;
    setAnnotations((prev) => prev.map((a) => (a.id === selectedId ? { ...a, ...patch } : a)));
  };

  const buildCombinedBytes = async (): Promise<Uint8Array> => {
    const filesMap = new Map<string, LoadedFile>();
    loadedFiles.forEach((f) => filesMap.set(f.id, f));
    const unifiedPdf = await exportModifiedPagesPdf(pages, filesMap);
    return await applyRichEditorToPdf(unifiedPdf, annotations, watermark, headerFooter, background);
  };

  const handleExportPdf = async () => {
    if (pages.length === 0) return;
    try {
      setIsSaving(true);
      const outBytes = await buildCombinedBytes();
      const baseName = loadedFiles[0]?.name.replace(/\.pdf$/i, '') || 'dotori';
      downloadFile(outBytes, `${baseName}_edited.pdf`);
      confetti({ particleCount: 70, spread: 60 });
    } catch (err) {
      console.error(err);
      alert('편집 PDF 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyToWorkspace = async () => {
    if (pages.length === 0) return;
    try {
      setIsSaving(true);
      const outBytes = await buildCombinedBytes();
      await onApplyEditedPdf(outBytes);
      setAnnotations([]);
      setUndoStack([]);
      setRedoStack([]);
      setSelectedId(null);
      setWatermark((w) => ({ ...w, enabled: false }));
      setHeaderFooter((h) => ({ ...h, enabled: false }));
      setBackground((b) => ({ ...b, enabled: false }));
      confetti({ particleCount: 60, spread: 50 });
    } catch (err) {
      console.error(err);
      alert('문서 반영 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const pageAnns = annotations.filter((a) => a.pageIndex === selectedPageIdx);
  const renderAnns = dragState?.mode === 'create' && dragState.draft ? [...pageAnns, dragState.draft] : pageAnns;

  const panelCls = isLight ? 'bg-white/95 border-slate-200 text-slate-800' : 'bg-[#12131D]/90 border-white/10 text-gray-200';
  const inputCls = isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white';

  const toolsList: Array<{ id: EditorToolType; icon: any; label: string }> = [
    { id: 'select', icon: MousePointer2, label: '선택/이동' },
    { id: 'text', icon: Type, label: '텍스트 추가' },
    { id: 'replace-text', icon: Eraser, label: '지우개+수정' },
    { id: 'highlight', icon: Highlighter, label: '형광펜' },
    { id: 'underline', icon: Underline, label: '밑줄' },
    { id: 'strikeout', icon: Strikethrough, label: '취소선' },
    { id: 'note', icon: StickyNote, label: '메모 노트' },
    { id: 'pen', icon: Pen, label: '자유 그리기' },
    { id: 'rect', icon: Square, label: '사각형' },
    { id: 'circle', icon: Circle, label: '원/타원' },
    { id: 'line', icon: Minus, label: '직선' },
    { id: 'arrow', icon: MoveUpRight, label: '화살표' },
    { id: 'image', icon: ImageIcon, label: '그림 삽입' },
    { id: 'link', icon: Link2, label: '링크 추가' },
    { id: 'stamp', icon: Stamp, label: '도장·서명' },
  ];

  return (
    <div className="flex flex-col h-full gap-2.5 overflow-hidden">
      <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

      {/* Top Editor Ribbon */}
      <div className={`p-2 rounded-2xl border backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 shrink-0 ${panelCls}`}>
        <div className="flex items-center gap-1 flex-wrap">
          {toolsList.map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTool(item.id);
                  if (item.id === 'image') imageInputRef.current?.click();
                  if (item.id === 'stamp') setShowSignatureModal(true);
                }}
                className={`flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow'
                    : isLight
                    ? 'hover:bg-slate-100 text-slate-700'
                    : 'hover:bg-white/10 text-gray-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowDecoratorModal(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>워터마크 · 머리글/바닥글 · 배경</span>
          </button>

          <button onClick={handleUndo} disabled={undoStack.length === 0} className="p-1.5 rounded-lg disabled:opacity-30 cursor-pointer hover:bg-white/10" title="실행 취소">
            <Undo2 className="w-4 h-4" />
          </button>
          <button onClick={handleRedo} disabled={redoStack.length === 0} className="p-1.5 rounded-lg disabled:opacity-30 cursor-pointer hover:bg-white/10" title="다시 실행">
            <Redo2 className="w-4 h-4" />
          </button>

          {selectedId && (
            <button
              onClick={() => {
                commitAnnotations((prev) => prev.filter((a) => a.id !== selectedId));
                setSelectedId(null);
              }}
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              title="선택 요소 삭제"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          <button
            disabled={isSaving || pages.length === 0}
            onClick={handleApplyToWorkspace}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>문서에 반영</span>
          </button>

          <button
            disabled={isSaving || pages.length === 0}
            onClick={handleExportPdf}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isSaving ? '저장 중...' : 'PDF 저장'}</span>
          </button>
        </div>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3 overflow-hidden">
        {/* Left Inspector Sidebar */}
        <div className={`w-full md:w-72 p-4 rounded-2xl border backdrop-blur-xl flex flex-col gap-3 overflow-y-auto shrink-0 ${panelCls}`}>
          <div>
            <label className="text-[11px] font-bold opacity-70 block mb-1">편집 대상 페이지</label>
            <select
              value={selectedPageIdx}
              onChange={(e) => {
                setSelectedPageIdx(Number(e.target.value));
                setSelectedId(null);
              }}
              className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
            >
              {pages.map((p, i) => (
                <option key={p.id} value={i}>
                  {i + 1} 페이지 ({p.fileName})
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 rounded-xl border border-dashed border-pink-500/30 bg-pink-500/5 text-[11px] leading-relaxed">
            <strong>사용 팁:</strong> 텍스트/지우개+수정/메모/링크는 <strong>클릭</strong>, 형광펜/밑줄/도형/펜은 <strong>드래그</strong>하여 배치합니다. 배치 후 <b>선택/이동</b>으로 위치·크기·내용을 자유롭게 수정하세요.
          </div>

          {/* Live Properties (either Selected Element or Tool Defaults) */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold border-b pb-1 border-white/10">
              {selectedAnn ? `선택된 요소 (${selectedAnn.type}) 속성` : `도구 기본 속성 (${tool})`}
            </div>

            {(selectedAnn?.type === 'text' ||
              selectedAnn?.type === 'replace-text' ||
              selectedAnn?.type === 'note' ||
              selectedAnn?.type === 'link' ||
              tool === 'text' ||
              tool === 'replace-text' ||
              tool === 'note' ||
              tool === 'link') && (
              <div>
                <label className="text-[11px] font-semibold opacity-70 block mb-1">문구 / 내용 (한글 지원)</label>
                <textarea
                  rows={2}
                  value={selectedAnn ? selectedAnn.text || '' : textInput}
                  onChange={(e) => (selectedAnn ? updateSelectedAnn({ text: e.target.value }) : setTextInput(e.target.value))}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-xs border outline-none ${inputCls}`}
                />
              </div>
            )}

            {(selectedAnn?.type === 'link' || tool === 'link') && (
              <div className="space-y-2 p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20">
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => (selectedAnn ? updateSelectedAnn({ linkType: 'url' }) : setLinkType('url'))}
                    className={`py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      (selectedAnn ? selectedAnn.linkType : linkType) !== 'page'
                        ? 'bg-sky-500 text-white'
                        : 'opacity-70'
                    }`}
                  >
                    웹 URL 링크
                  </button>
                  <button
                    type="button"
                    onClick={() => (selectedAnn ? updateSelectedAnn({ linkType: 'page' }) : setLinkType('page'))}
                    className={`py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      (selectedAnn ? selectedAnn.linkType : linkType) === 'page'
                        ? 'bg-sky-500 text-white'
                        : 'opacity-70'
                    }`}
                  >
                    내부 페이지 이동
                  </button>
                </div>
                {(selectedAnn ? selectedAnn.linkType : linkType) === 'page' ? (
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, pages.length)}
                    value={selectedAnn ? selectedAnn.linkPageIndex || 1 : linkPageNum}
                    onChange={(e) =>
                      selectedAnn
                        ? updateSelectedAnn({ linkPageIndex: Number(e.target.value) })
                        : setLinkPageNum(Number(e.target.value))
                    }
                    className={`w-full px-2.5 py-1.5 rounded-lg text-xs border ${inputCls}`}
                  />
                ) : (
                  <input
                    type="text"
                    value={selectedAnn ? selectedAnn.linkUrl || '' : linkUrl}
                    onChange={(e) =>
                      selectedAnn ? updateSelectedAnn({ linkUrl: e.target.value }) : setLinkUrl(e.target.value)
                    }
                    placeholder="https://..."
                    className={`w-full px-2.5 py-1.5 rounded-lg text-xs border ${inputCls}`}
                  />
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold opacity-70 block mb-1">주 색상</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={selectedAnn ? selectedAnn.color : color}
                    onChange={(e) => (selectedAnn ? updateSelectedAnn({ color: e.target.value }) : setColor(e.target.value))}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-[10px] font-mono opacity-75">{selectedAnn ? selectedAnn.color : color}</span>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold opacity-70 block mb-1">배경/덮기 색</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={selectedAnn?.bgColor && selectedAnn.bgColor !== 'transparent' ? selectedAnn.bgColor : fillBg}
                    onChange={(e) => (selectedAnn ? updateSelectedAnn({ bgColor: e.target.value }) : setFillBg(e.target.value))}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => (selectedAnn ? updateSelectedAnn({ bgColor: 'transparent' }) : setFillBg('transparent'))}
                    className="text-[10px] underline opacity-75 cursor-pointer"
                  >
                    투명
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold opacity-70 flex justify-between mb-1">
                <span>글자 크기 / 선 두께</span>
                <span>
                  {selectedAnn ? selectedAnn.fontSize || fontSize : fontSize}pt · {selectedAnn ? selectedAnn.strokeWidth || strokeWidth : strokeWidth}px
                </span>
              </label>
              <input
                type="range"
                min={8}
                max={48}
                value={selectedAnn ? selectedAnn.fontSize || fontSize : fontSize}
                onChange={(e) =>
                  selectedAnn ? updateSelectedAnn({ fontSize: Number(e.target.value) }) : setFontSize(Number(e.target.value))
                }
                className="w-full accent-pink-500 cursor-pointer"
              />
              <input
                type="range"
                min={1}
                max={12}
                value={selectedAnn ? selectedAnn.strokeWidth || strokeWidth : strokeWidth}
                onChange={(e) =>
                  selectedAnn ? updateSelectedAnn({ strokeWidth: Number(e.target.value) }) : setStrokeWidth(Number(e.target.value))
                }
                className="w-full accent-indigo-500 cursor-pointer mt-1"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => (selectedAnn ? updateSelectedAnn({ bold: !selectedAnn.bold }) : setBold(!bold))}
                className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  (selectedAnn ? selectedAnn.bold : bold)
                    ? 'bg-pink-500 text-white border-pink-500'
                    : isLight ? 'border-slate-300' : 'border-white/15'
                }`}
              >
                굵게 (B)
              </button>
              <div className="text-[11px] opacity-75">
                투명도 {Math.round(((selectedAnn ? selectedAnn.opacity : opacity) ?? 1) * 100)}%
              </div>
            </div>
            <input
              type="range"
              min={0.15}
              max={1}
              step={0.05}
              value={(selectedAnn ? selectedAnn.opacity : opacity) ?? 1}
              onChange={(e) =>
                selectedAnn ? updateSelectedAnn({ opacity: Number(e.target.value) }) : setOpacity(Number(e.target.value))
              }
              className="w-full accent-pink-500 cursor-pointer"
            />
          </div>

          {/* Preset Stamps Quick Tray */}
          <div className="pt-2 border-t border-white/10">
            <div className="text-[11px] font-bold opacity-70 mb-1.5">빠른 결재/보안 도장 삽입</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                ['승인 APPROVED', '#DC2626'],
                ['대외비 CONFIDENTIAL', '#7C3AED'],
                ['검토완료 REVIEWED', '#059669'],
                ['사본 COPY', '#2563EB'],
              ].map(([lbl, clr]) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => addStampDataUrl(generatePresetStampDataUrl(lbl, clr))}
                  style={{ color: clr, borderColor: clr }}
                  className="py-1.5 px-2 rounded-lg border text-[10px] font-bold bg-white/80 hover:scale-[1.02] transition cursor-pointer truncate"
                >
                  {lbl.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Interactive PDF Canvas */}
        <div
          className={`flex-1 rounded-2xl border overflow-auto p-6 flex items-start justify-center ${
            isLight ? 'bg-slate-200/70 border-slate-200' : 'bg-[#07070B] border-white/10'
          }`}
        >
          {activePage && (
            <div
              ref={canvasBoxRef}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
              className={`relative shadow-2xl rounded bg-white select-none shrink-0 ${
                tool === 'select' ? 'cursor-default' : 'cursor-crosshair'
              }`}
              style={{ width: '640px' }}
            >
              <img
                src={hiResUrl || activePage.thumbnailUrl}
                alt="Editor Canvas"
                style={{ transform: `rotate(${activePage.rotation}deg)` }}
                className="w-full h-auto block pointer-events-none select-none"
              />

              {/* Background Tint Preview */}
              {background.enabled && (
                <div
                  style={{ backgroundColor: background.color, opacity: background.opacity }}
                  className="absolute inset-0 pointer-events-none"
                />
              )}

              {/* Watermark Preview */}
              {watermark.enabled && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                  <span
                    style={{
                      opacity: watermark.opacity,
                      color: watermark.color,
                      fontSize: `${watermark.fontSize * 0.75}px`,
                      transform: `rotate(-${watermark.angle}deg)`,
                    }}
                    className="font-black whitespace-nowrap"
                  >
                    {watermark.text}
                  </span>
                </div>
              )}

              {/* Annotations Overlay */}
              {renderAnns.map((ann) => {
                const isSel = ann.id === selectedId;
                const isTextLike = ann.type === 'text' || ann.type === 'replace-text' || ann.type === 'note';
                const isEditing = editingId === ann.id && isTextLike;

                const commonSelectHandler = (e: React.MouseEvent) => {
                  if (tool !== 'select') return;
                  if (isEditing) return;
                  e.stopPropagation();
                  wasSelectedBeforeClickRef.current = ann.id === selectedId;
                  dragMovedRef.current = false;
                  if (editingId && editingId !== ann.id) {
                    setEditingId(null);
                  }
                  setSelectedId(ann.id);
                  const pt = toPct(e.clientX, e.clientY);
                  setDragState({ mode: 'move', startX: pt.x, startY: pt.y, origAnn: { ...ann } });
                };

                const enterInlineEdit = (e: React.MouseEvent) => {
                  if (tool !== 'select' || !isTextLike) return;
                  e.stopPropagation();
                  setSelectedId(ann.id);
                  setEditingId(ann.id);
                };

                if (ann.type === 'pen' && ann.points) {
                  const pathD = ann.points
                    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                    .join(' ');
                  return (
                    <svg
                      key={ann.id}
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    >
                      <path
                        d={pathD}
                        fill="none"
                        stroke={ann.color}
                        strokeWidth={(ann.strokeWidth || 3) * 0.18}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={ann.opacity ?? 1}
                      />
                    </svg>
                  );
                }

                if (ann.type === 'line' || ann.type === 'arrow') {
                  const x2 = ann.x + ann.width;
                  const y2 = ann.y + ann.height;
                  return (
                    <svg
                      key={ann.id}
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    >
                      <defs>
                        <marker id={`arr-${ann.id}`} markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
                          <path d="M0,0 L4,2 L0,4 Z" fill={ann.color} />
                        </marker>
                      </defs>
                      <line
                        x1={ann.x}
                        y1={ann.y}
                        x2={x2}
                        y2={y2}
                        stroke={ann.color}
                        strokeWidth={(ann.strokeWidth || 2.5) * 0.18}
                        markerEnd={ann.type === 'arrow' ? `url(#arr-${ann.id})` : undefined}
                      />
                    </svg>
                  );
                }

                return (
                  <div
                    key={ann.id}
                    onMouseDown={commonSelectHandler}
                    onClick={(e) => {
                      if (tool !== 'select') return;
                      e.stopPropagation();
                      if (isTextLike && wasSelectedBeforeClickRef.current && !dragMovedRef.current) {
                        setEditingId(ann.id);
                      }
                    }}
                    onDoubleClick={enterInlineEdit}
                    style={{
                      left: `${ann.x}%`,
                      top: `${ann.y}%`,
                      width: `${ann.width}%`,
                      height: `${ann.height}%`,
                      opacity: ann.opacity ?? 1,
                    }}
                    className={`absolute ${
                      tool === 'select'
                        ? isEditing
                          ? 'cursor-text pointer-events-auto'
                          : 'cursor-move pointer-events-auto'
                        : 'pointer-events-none'
                    } ${isSel ? 'ring-2 ring-pink-500 ring-offset-1' : ''}`}
                  >
                    {isEditing && (
                      <div
                        className="absolute -top-6 left-0 flex items-center gap-1 z-20"
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        <span
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            dragMovedRef.current = false;
                            const pt = toPct(e.clientX, e.clientY);
                            setDragState({ mode: 'move', startX: pt.x, startY: pt.y, origAnn: { ...ann } });
                          }}
                          className="px-1.5 py-0.5 rounded bg-pink-500 text-white text-[10px] font-bold cursor-move shadow"
                        >
                          이동
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(null);
                          }}
                          className="px-1.5 py-0.5 rounded bg-slate-800 text-white text-[10px] font-bold cursor-pointer shadow"
                        >
                          완료
                        </button>
                      </div>
                    )}

                    {(ann.type === 'text' || ann.type === 'replace-text') &&
                      (isEditing ? (
                        <textarea
                          ref={inlineTextareaRef}
                          autoFocus
                          value={ann.text || ''}
                          placeholder="여기에 텍스트 입력"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAnnotations((prev) => prev.map((a) => (a.id === ann.id ? { ...a, text: val } : a)));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              e.preventDefault();
                              setEditingId(null);
                            }
                          }}
                          style={{
                            color: ann.color,
                            backgroundColor: ann.bgColor && ann.bgColor !== 'transparent' ? ann.bgColor : undefined,
                            fontSize: `${Math.max(10, (ann.fontSize || 14) * 0.85)}px`,
                            fontWeight: ann.bold ? 'bold' : 'normal',
                          }}
                          className="w-full h-full px-1 py-0.5 leading-tight border border-dashed border-pink-500/80 bg-transparent resize-none outline-none select-text cursor-text overflow-auto"
                        />
                      ) : (
                        <div
                          style={{
                            color: ann.color,
                            backgroundColor: ann.bgColor && ann.bgColor !== 'transparent' ? ann.bgColor : undefined,
                            fontSize: `${Math.max(10, (ann.fontSize || 14) * 0.85)}px`,
                            fontWeight: ann.bold ? 'bold' : 'normal',
                          }}
                          className={`w-full h-full px-1 py-0.5 overflow-hidden whitespace-pre-wrap leading-tight border border-dashed border-pink-400/50 ${
                            !(ann.text || '').trim() ? 'opacity-50' : ''
                          }`}
                        >
                          {ann.text || '여기에 텍스트 입력'}
                        </div>
                      ))}

                    {ann.type === 'highlight' && (
                      <div style={{ backgroundColor: ann.color }} className="w-full h-full rounded-xs" />
                    )}

                    {ann.type === 'underline' && (
                      <div style={{ borderBottom: `3px solid ${ann.color}` }} className="w-full h-full" />
                    )}

                    {ann.type === 'strikeout' && (
                      <div className="w-full h-full flex items-center">
                        <div style={{ borderTop: `3px solid ${ann.color}` }} className="w-full" />
                      </div>
                    )}

                    {ann.type === 'rect' && (
                      <div
                        style={{
                          border: `${ann.strokeWidth || 2}px solid ${ann.color}`,
                          backgroundColor: ann.bgColor !== 'transparent' ? ann.bgColor : undefined,
                        }}
                        className="w-full h-full"
                      />
                    )}

                    {ann.type === 'circle' && (
                      <div
                        style={{
                          border: `${ann.strokeWidth || 2}px solid ${ann.color}`,
                          backgroundColor: ann.bgColor !== 'transparent' ? ann.bgColor : undefined,
                        }}
                        className="w-full h-full rounded-full"
                      />
                    )}

                    {ann.type === 'note' &&
                      (isEditing ? (
                        <div className="w-full h-full p-1.5 rounded-lg bg-amber-100 border-2 border-amber-500 text-amber-950 text-[11px] font-medium shadow flex gap-1 items-start">
                          <span className="shrink-0 leading-tight">📝</span>
                          <textarea
                            ref={inlineTextareaRef}
                            autoFocus
                            value={ann.text || ''}
                            placeholder="검토 메모를 입력하세요"
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAnnotations((prev) => prev.map((a) => (a.id === ann.id ? { ...a, text: val } : a)));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') {
                                e.preventDefault();
                                setEditingId(null);
                              }
                            }}
                            className="w-full h-full bg-transparent text-amber-950 placeholder:text-amber-700/60 text-[11px] leading-tight resize-none outline-none select-text cursor-text"
                          />
                        </div>
                      ) : (
                        <div className="w-full h-full p-1.5 rounded-lg bg-amber-100 border border-amber-500 text-amber-950 text-[10px] font-medium shadow overflow-hidden whitespace-pre-wrap">
                          📝{' '}
                          <span className={!(ann.text || '').trim() ? 'opacity-60' : ''}>
                            {ann.text || '검토 메모를 입력하세요'}
                          </span>
                        </div>
                      ))}

                    {ann.type === 'link' && (
                      <div className="w-full h-full px-1.5 flex items-center text-[11px] font-bold text-blue-700 bg-blue-500/15 border border-blue-500/60 underline truncate">
                        🔗 {ann.text}
                      </div>
                    )}

                    {(ann.type === 'image' || ann.type === 'stamp') && ann.imageDataUrl && (
                      <img src={ann.imageDataUrl} alt="Overlay" className="w-full h-full object-contain pointer-events-none" />
                    )}

                    {isSel && (
                      <div
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          const pt = toPct(e.clientX, e.clientY);
                          setDragState({ mode: 'resize', startX: pt.x, startY: pt.y, origAnn: { ...ann } });
                        }}
                        className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-pink-500 border-2 border-white cursor-nwse-resize"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Signature / Custom Stamp Modal */}
      {showSignatureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${panelCls}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <PenTool className="w-4 h-4 text-pink-500" />
                <span>자필 서명 또는 도장 삽입</span>
              </h3>
              <button onClick={() => setShowSignatureModal(false)} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <canvas
              ref={sigCanvasRef}
              width={380}
              height={160}
              onMouseDown={(e) => {
                const c = sigCanvasRef.current;
                if (!c) return;
                const ctx = c.getContext('2d')!;
                const r = c.getBoundingClientRect();
                setIsSigDrawing(true);
                ctx.beginPath();
                ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
              }}
              onMouseMove={(e) => {
                if (!isSigDrawing) return;
                const c = sigCanvasRef.current;
                if (!c) return;
                const ctx = c.getContext('2d')!;
                const r = c.getBoundingClientRect();
                ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
                ctx.strokeStyle = '#0F172A';
                ctx.lineWidth = 3.2;
                ctx.lineCap = 'round';
                ctx.stroke();
              }}
              onMouseUp={() => setIsSigDrawing(false)}
              onMouseLeave={() => setIsSigDrawing(false)}
              className="w-full h-40 bg-white rounded-xl border border-slate-300 cursor-crosshair"
            />
            <div className="flex justify-between mt-3">
              <button
                onClick={() => {
                  const c = sigCanvasRef.current;
                  c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 cursor-pointer"
              >
                다시 그리기
              </button>
              <button
                onClick={() => {
                  const c = sigCanvasRef.current;
                  if (c) addStampDataUrl(c.toDataURL('image/png'));
                }}
                className="px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 cursor-pointer"
              >
                서명 문서에 추가
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Watermark, Header/Footer, Background Modal */}
      {showDecoratorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`w-full max-w-xl rounded-2xl border p-5 shadow-2xl max-h-[88vh] overflow-y-auto space-y-4 ${panelCls}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>전체 페이지 워터마크 · 머리글/바닥글 · 배경 설정</span>
              </h3>
              <button onClick={() => setShowDecoratorModal(false)} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Watermark Section */}
            <div className="p-3.5 rounded-xl border border-white/10 bg-black/10 space-y-2.5">
              <label className="flex items-center justify-between font-bold text-xs cursor-pointer">
                <span>1. 워터마크 (Watermark)</span>
                <input
                  type="checkbox"
                  checked={watermark.enabled}
                  onChange={(e) => setWatermark({ ...watermark, enabled: e.target.checked })}
                  className="accent-pink-500 w-4 h-4"
                />
              </label>
              {watermark.enabled && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    value={watermark.text}
                    onChange={(e) => setWatermark({ ...watermark, text: e.target.value })}
                    placeholder="워터마크 문구 (한글 지원)"
                    className={`col-span-2 px-2.5 py-1.5 rounded-lg border ${inputCls}`}
                  />
                  <div>
                    <span className="text-[10px] opacity-70">크기 ({watermark.fontSize}pt)</span>
                    <input type="range" min={18} max={90} value={watermark.fontSize} onChange={(e) => setWatermark({ ...watermark, fontSize: Number(e.target.value) })} className="w-full accent-pink-500" />
                  </div>
                  <div>
                    <span className="text-[10px] opacity-70">투명도 ({Math.round(watermark.opacity * 100)}%)</span>
                    <input type="range" min={0.05} max={0.85} step={0.05} value={watermark.opacity} onChange={(e) => setWatermark({ ...watermark, opacity: Number(e.target.value) })} className="w-full accent-pink-500" />
                  </div>
                  <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
                    <input type="checkbox" checked={watermark.tiled} onChange={(e) => setWatermark({ ...watermark, tiled: e.target.checked })} className="accent-pink-500" />
                    <span>바둑판 반복 채우기</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px]">각도 {watermark.angle}°</span>
                    <input type="color" value={watermark.color} onChange={(e) => setWatermark({ ...watermark, color: e.target.value })} className="w-6 h-6" />
                  </div>
                </div>
              )}
            </div>

            {/* Header & Footer Section */}
            <div className="p-3.5 rounded-xl border border-white/10 bg-black/10 space-y-2.5">
              <label className="flex items-center justify-between font-bold text-xs cursor-pointer">
                <span>2. 머리글 / 바닥글 · 페이지 번호 ({'{page}'}, {'{total}'}, {'{date}'})</span>
                <input
                  type="checkbox"
                  checked={headerFooter.enabled}
                  onChange={(e) => setHeaderFooter({ ...headerFooter, enabled: e.target.checked })}
                  className="accent-pink-500 w-4 h-4"
                />
              </label>
              {headerFooter.enabled && (
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <input value={headerFooter.headerLeft} onChange={(e) => setHeaderFooter({ ...headerFooter, headerLeft: e.target.value })} placeholder="머리글 좌" className={`px-2 py-1.5 rounded-lg border ${inputCls}`} />
                  <input value={headerFooter.headerCenter} onChange={(e) => setHeaderFooter({ ...headerFooter, headerCenter: e.target.value })} placeholder="머리글 중" className={`px-2 py-1.5 rounded-lg border ${inputCls}`} />
                  <input value={headerFooter.headerRight} onChange={(e) => setHeaderFooter({ ...headerFooter, headerRight: e.target.value })} placeholder="머리글 우" className={`px-2 py-1.5 rounded-lg border ${inputCls}`} />
                  <input value={headerFooter.footerLeft} onChange={(e) => setHeaderFooter({ ...headerFooter, footerLeft: e.target.value })} placeholder="바닥글 좌" className={`px-2 py-1.5 rounded-lg border ${inputCls}`} />
                  <input value={headerFooter.footerCenter} onChange={(e) => setHeaderFooter({ ...headerFooter, footerCenter: e.target.value })} placeholder="바닥글 중" className={`px-2 py-1.5 rounded-lg border ${inputCls}`} />
                  <input value={headerFooter.footerRight} onChange={(e) => setHeaderFooter({ ...headerFooter, footerRight: e.target.value })} placeholder="바닥글 우" className={`px-2 py-1.5 rounded-lg border ${inputCls}`} />
                </div>
              )}
            </div>

            {/* Background Section */}
            <div className="p-3.5 rounded-xl border border-white/10 bg-black/10 space-y-2">
              <label className="flex items-center justify-between font-bold text-xs cursor-pointer">
                <span>3. 문서 색조 배경</span>
                <input
                  type="checkbox"
                  checked={background.enabled}
                  onChange={(e) => setBackground({ ...background, enabled: e.target.checked })}
                  className="accent-pink-500 w-4 h-4"
                />
              </label>
              {background.enabled && (
                <div className="flex items-center gap-3 text-xs">
                  <input type="color" value={background.color} onChange={(e) => setBackground({ ...background, color: e.target.value })} className="w-8 h-8" />
                  <input type="range" min={0.05} max={0.45} step={0.05} value={background.opacity} onChange={(e) => setBackground({ ...background, opacity: Number(e.target.value) })} className="flex-1 accent-pink-500" />
                  <span>{Math.round(background.opacity * 100)}%</span>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowDecoratorModal(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 cursor-pointer"
              >
                설정 완료
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

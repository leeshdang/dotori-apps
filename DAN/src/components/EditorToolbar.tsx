import React, { useRef, useState } from 'react';
import {
  FilePlus2,
  FolderOpen,
  Save,
  Printer,
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Table2,
  ImagePlus,
  PanelRight,
  ChevronDown,
  Plus,
  Minus,
} from 'lucide-react';
import { Language, Theme } from '../types';
import { translations } from '../i18n/translations';

interface EditorToolbarProps {
  theme: Theme;
  lang: Language;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  showInspector: boolean;
  onToggleInspector: () => void;
  onNewDoc: () => void;
  onOpenFileClick: () => void;
  onSaveHwpx: () => void;
  onExportHtml: () => void;
  onExportMd: () => void;
  onExportTxt: () => void;
  onPrintPdf: () => void;
  onExecFormat: (cmd: string, value?: string) => void;
  onApplyFontSizePt: (pt: number) => void;
  onInsertTable: (rows: number, cols: number) => void;
  onAddTableRow: () => void;
  onAddTableCol: () => void;
  onDeleteTableRow: () => void;
  onInsertImageClick?: () => void;
  onInsertImageFile: (file: File) => void;
}

const FONT_FAMILIES = [
  { label: 'Pretendard', value: 'Pretendard Variable, Pretendard, sans-serif' },
  { label: '맑은 고딕', value: 'Malgun Gothic, sans-serif' },
  { label: 'Noto Sans KR', value: 'Noto Sans KR, sans-serif' },
  { label: '바탕 (Serif)', value: 'Batang, Georgia, serif' },
  { label: '고정폭 (Mono)', value: 'Consolas, monospace' },
];

const FONT_SIZES = [9, 10, 10.5, 11, 12, 14, 16, 18, 22, 26, 32];

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  theme,
  lang,
  zoom,
  onZoomChange,
  showInspector,
  onToggleInspector,
  onNewDoc,
  onOpenFileClick,
  onSaveHwpx,
  onExportHtml,
  onExportMd,
  onExportTxt,
  onPrintPdf,
  onExecFormat,
  onApplyFontSizePt,
  onInsertTable,
  onAddTableRow,
  onAddTableCol,
  onDeleteTableRow,
  onInsertImageClick,
  onInsertImageFile,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const [exportOpen, setExportOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [textColor, setTextColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FEF08A');

  const imageInputRef = useRef<HTMLInputElement>(null);

  const btnCls = `p-1.5 rounded-lg transition cursor-pointer flex items-center justify-center ${
    isLight
      ? 'text-slate-700 hover:bg-slate-200/80 hover:text-slate-950'
      : 'text-gray-300 hover:bg-white/10 hover:text-white'
  }`;

  const pillBtnCls = `px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
    isLight
      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
      : 'bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10'
  }`;

  const selectCls = `px-2 py-1 text-xs rounded-lg border focus:outline-none cursor-pointer ${
    isLight
      ? 'bg-white border-slate-300 text-slate-800'
      : 'bg-[#12131D] border-white/15 text-gray-200'
  }`;

  const dividerCls = `w-px h-5 mx-1 shrink-0 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`;

  return (
    <div
      className={`no-print px-3 py-2 border-b flex flex-wrap items-center gap-1.5 shrink-0 z-20 select-none ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-800'
          : 'bg-[#12131D]/90 border-white/10 text-gray-200 backdrop-blur-xl'
      }`}
    >
      {/* File operations */}
      <button onClick={onNewDoc} className={pillBtnCls} title={t.newDoc}>
        <FilePlus2 className="w-3.5 h-3.5 text-indigo-500" />
        <span className="hidden sm:inline">{t.newDoc}</span>
      </button>

      <button onClick={onOpenFileClick} className={pillBtnCls} title={t.openFile}>
        <FolderOpen className="w-3.5 h-3.5 text-pink-500" />
        <span className="hidden sm:inline">{t.openFile}</span>
      </button>

      {/* Save dropdown */}
      <div className="relative">
        <button
          onClick={() => {
            setExportOpen((v) => !v);
            setTableOpen(false);
          }}
          className={pillBtnCls}
          title={t.exportMenu}
        >
          <Save className="w-3.5 h-3.5 text-emerald-500" />
          <span className="hidden sm:inline">{t.exportMenu}</span>
          <ChevronDown className="w-3 h-3 opacity-60" />
        </button>

        {exportOpen && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setExportOpen(false)} />
            <div
              className={`absolute left-0 top-full mt-1.5 w-48 rounded-xl border shadow-xl p-1.5 z-40 ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800'
                  : 'bg-[#12131D] border-white/15 text-gray-200'
              }`}
            >
              <button
                onClick={() => {
                  setExportOpen(false);
                  onSaveHwpx();
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  isLight
                    ? 'hover:bg-pink-50 text-pink-600'
                    : 'hover:bg-pink-500/15 text-pink-300'
                }`}
              >
                {t.exportHwpx}
              </button>
              <div className={`h-px my-1 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />
              <button
                onClick={() => {
                  setExportOpen(false);
                  onExportHtml();
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                  isLight ? 'hover:bg-slate-100' : 'hover:bg-white/10'
                }`}
              >
                {t.exportHtml}
              </button>
              <button
                onClick={() => {
                  setExportOpen(false);
                  onExportMd();
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                  isLight ? 'hover:bg-slate-100' : 'hover:bg-white/10'
                }`}
              >
                {t.exportMd}
              </button>
              <button
                onClick={() => {
                  setExportOpen(false);
                  onExportTxt();
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                  isLight ? 'hover:bg-slate-100' : 'hover:bg-white/10'
                }`}
              >
                {t.exportTxt}
              </button>
              <div className={`h-px my-1 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />
              <button
                onClick={() => {
                  setExportOpen(false);
                  onPrintPdf();
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 cursor-pointer ${
                  isLight ? 'hover:bg-slate-100 text-indigo-700' : 'hover:bg-white/10 text-indigo-300'
                }`}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t.printPdf}</span>
              </button>
            </div>
          </>
        )}
      </div>

      <div className={dividerCls} />

      {/* Undo / Redo */}
      <button onClick={() => onExecFormat('undo')} className={btnCls} title={t.undo}>
        <Undo2 className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('redo')} className={btnCls} title={t.redo}>
        <Redo2 className="w-4 h-4" />
      </button>

      <div className={dividerCls} />

      {/* Heading & Font */}
      <select
        defaultValue="p"
        onChange={(e) => onExecFormat('formatBlock', e.target.value)}
        className={selectCls}
        title="Block Style"
      >
        <option value="p">본문 (P)</option>
        <option value="h1">제목 1 (H1)</option>
        <option value="h2">제목 2 (H2)</option>
        <option value="h3">제목 3 (H3)</option>
      </select>

      <select
        defaultValue={FONT_FAMILIES[0].value}
        onChange={(e) => onExecFormat('fontName', e.target.value)}
        className={`${selectCls} hidden md:block max-w-[120px]`}
        title="Font Family"
      >
        {FONT_FAMILIES.map((f) => (
          <option key={f.label} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>

      <select
        defaultValue="10.5"
        onChange={(e) => onApplyFontSizePt(parseFloat(e.target.value))}
        className={selectCls}
        title="Font Size (pt)"
      >
        {FONT_SIZES.map((sz) => (
          <option key={sz} value={String(sz)}>
            {sz} pt
          </option>
        ))}
      </select>

      <div className={dividerCls} />

      {/* Text Formatting */}
      <button onClick={() => onExecFormat('bold')} className={btnCls} title={t.bold}>
        <Bold className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('italic')} className={btnCls} title={t.italic}>
        <Italic className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('underline')} className={btnCls} title={t.underline}>
        <Underline className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('strikeThrough')} className={btnCls} title={t.strike}>
        <Strikethrough className="w-4 h-4" />
      </button>

      {/* Text & Highlight Colors */}
      <label
        className={`${btnCls} relative gap-1 px-1.5`}
        title={t.textColor}
      >
        <span className="text-xs font-bold underline decoration-2" style={{ textDecorationColor: textColor }}>
          A
        </span>
        <input
          type="color"
          value={textColor}
          onChange={(e) => {
            setTextColor(e.target.value);
            onExecFormat('foreColor', e.target.value);
          }}
          className="sr-only"
        />
      </label>

      <label
        className={`${btnCls} relative gap-1 px-1.5`}
        title={t.highlightColor}
      >
        <span
          className="text-[11px] font-bold px-1 rounded text-slate-900"
          style={{ backgroundColor: bgColor }}
        >
          ab
        </span>
        <input
          type="color"
          value={bgColor}
          onChange={(e) => {
            setBgColor(e.target.value);
            onExecFormat('hiliteColor', e.target.value);
          }}
          className="sr-only"
        />
      </label>

      <div className={dividerCls} />

      {/* Alignment */}
      <button onClick={() => onExecFormat('justifyLeft')} className={btnCls} title={t.alignLeft}>
        <AlignLeft className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('justifyCenter')} className={btnCls} title={t.alignCenter}>
        <AlignCenter className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('justifyRight')} className={btnCls} title={t.alignRight}>
        <AlignRight className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('justifyFull')} className={btnCls} title={t.alignJustify}>
        <AlignJustify className="w-4 h-4" />
      </button>

      <div className={dividerCls} />

      {/* Lists */}
      <button onClick={() => onExecFormat('insertUnorderedList')} className={btnCls} title={t.bulletList}>
        <List className="w-4 h-4" />
      </button>
      <button onClick={() => onExecFormat('insertOrderedList')} className={btnCls} title={t.orderedList}>
        <ListOrdered className="w-4 h-4" />
      </button>

      <div className={dividerCls} />

      {/* Table Insert & Editing */}
      <div className="relative flex items-center gap-1">
        <button
          onClick={() => {
            setTableOpen((v) => !v);
            setExportOpen(false);
          }}
          className={pillBtnCls}
          title={t.insertTable}
        >
          <Table2 className="w-3.5 h-3.5 text-sky-500" />
          <span className="hidden lg:inline">{t.insertTable}</span>
        </button>

        {tableOpen && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setTableOpen(false)} />
            <div
              className={`absolute left-0 top-full mt-1.5 w-56 rounded-xl border shadow-xl p-3 z-40 space-y-2.5 ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800'
                  : 'bg-[#12131D] border-white/15 text-gray-200'
              }`}
            >
              <div className="text-xs font-bold">{t.insertTable}</div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] flex flex-col gap-1">
                  <span>{t.rowsLabel}</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={tableRows}
                    onChange={(e) => setTableRows(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className={selectCls}
                  />
                </label>
                <label className="text-[11px] flex flex-col gap-1">
                  <span>{t.colsLabel}</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={tableCols}
                    onChange={(e) => setTableCols(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                    className={selectCls}
                  />
                </label>
              </div>
              <button
                onClick={() => {
                  onInsertTable(tableRows, tableCols);
                  setTableOpen(false);
                }}
                className="glow-btn w-full py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer"
              >
                {t.insertAction} ({tableRows}×{tableCols})
              </button>
              <div className={`pt-2 border-t flex items-center justify-between gap-1 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
                <button
                  onClick={() => {
                    onAddTableRow();
                    setTableOpen(false);
                  }}
                  className="text-[11px] px-2 py-1 rounded bg-sky-500/15 text-sky-600 dark:text-sky-300 hover:bg-sky-500/25 cursor-pointer flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" />
                  {t.addRow}
                </button>
                <button
                  onClick={() => {
                    onAddTableCol();
                    setTableOpen(false);
                  }}
                  className="text-[11px] px-2 py-1 rounded bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25 cursor-pointer flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" />
                  {t.addCol}
                </button>
                <button
                  onClick={() => {
                    onDeleteTableRow();
                    setTableOpen(false);
                  }}
                  className="text-[11px] px-2 py-1 rounded bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25 cursor-pointer flex items-center gap-0.5"
                >
                  <Minus className="w-3 h-3" />
                  {t.delRow}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Insert Image */}
      <button
        onClick={() => {
          if (onInsertImageClick) onInsertImageClick();
          else imageInputRef.current?.click();
        }}
        className={pillBtnCls}
        title={t.insertImage}
      >
        <ImagePlus className="w-3.5 h-3.5 text-amber-500" />
        <span className="hidden lg:inline">{t.insertImage}</span>
      </button>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onInsertImageFile(f);
          e.target.value = '';
        }}
      />

      {/* Right side: Zoom + Inspector */}
      <div className="ml-auto flex items-center gap-1.5">
        <select
          value={String(zoom)}
          onChange={(e) => onZoomChange(Number(e.target.value))}
          className={selectCls}
          title="Zoom"
        >
          <option value="0.75">75%</option>
          <option value="1">100%</option>
          <option value="1.25">125%</option>
          <option value="1.5">150%</option>
        </select>

        <button
          onClick={onToggleInspector}
          className={`p-1.5 rounded-lg border transition cursor-pointer ${
            showInspector
              ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-500'
              : isLight
              ? 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
          }`}
          title={t.inspector}
        >
          <PanelRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

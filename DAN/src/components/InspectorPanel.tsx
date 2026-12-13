import React from 'react';
import { FileCode2, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { DanDocument, getDocumentStats } from '../engine';
import { Language, Theme } from '../types';
import { translations } from '../i18n/translations';

interface InspectorPanelProps {
  theme: Theme;
  lang: Language;
  doc: DanDocument;
  onTitleChange: (title: string) => void;
  onLoadSample: () => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  theme,
  lang,
  doc,
  onTitleChange,
  onLoadSample,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';
  const stats = getDocumentStats(doc);

  const cardCls = `rounded-2xl border p-3.5 space-y-2 ${
    isLight
      ? 'bg-slate-50 border-slate-200 text-slate-800'
      : 'bg-white/5 border-white/10 text-gray-200'
  }`;

  return (
    <aside
      className={`no-print w-72 shrink-0 border-l overflow-y-auto p-4 space-y-4 select-none ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-800'
          : 'bg-[#12131D]/90 border-white/10 text-gray-200'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold">
          <FileCode2 className="w-4 h-4 text-pink-500" />
          <span>{t.inspector}</span>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 font-bold uppercase">
          {doc.sourceFormat}
        </span>
      </div>

      {/* Document Title */}
      <div className={cardCls}>
        <label className="text-[11px] font-semibold opacity-75 block">문서 제목</label>
        <input
          type="text"
          value={doc.title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t.docTitlePlaceholder}
          className={`w-full px-2.5 py-1.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-pink-500/50 ${
            isLight
              ? 'bg-white border-slate-300 text-slate-900'
              : 'bg-black/40 border-white/15 text-white'
          }`}
        />
        <div className="text-[11px] opacity-70 truncate">{doc.sourceFileName}</div>
      </div>

      {/* Quick Sample */}
      <button
        onClick={onLoadSample}
        className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
          isLight
            ? 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700'
            : 'bg-indigo-500/15 hover:bg-indigo-500/25 border-indigo-500/30 text-indigo-300'
        }`}
      >
        <Sparkles className="w-3.5 h-3.5 text-pink-500" />
        <span>{t.loadSample}</span>
      </button>

      {/* Stats Grid */}
      <div className={cardCls}>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className={`p-2 rounded-xl ${isLight ? 'bg-white border border-slate-200' : 'bg-black/30'}`}>
            <div className="text-[10px] opacity-65">{t.statChars}</div>
            <div className="font-bold text-sm">{stats.chars.toLocaleString()}</div>
          </div>
          <div className={`p-2 rounded-xl ${isLight ? 'bg-white border border-slate-200' : 'bg-black/30'}`}>
            <div className="text-[10px] opacity-65">{t.statWords}</div>
            <div className="font-bold text-sm">{stats.words.toLocaleString()}</div>
          </div>
          <div className={`p-2 rounded-xl ${isLight ? 'bg-white border border-slate-200' : 'bg-black/30'}`}>
            <div className="text-[10px] opacity-65">{t.statParagraphs}</div>
            <div className="font-bold text-sm">{stats.paragraphs.toLocaleString()}</div>
          </div>
          <div className={`p-2 rounded-xl ${isLight ? 'bg-white border border-slate-200' : 'bg-black/30'}`}>
            <div className="text-[10px] opacity-65">
              {t.statTables} / {t.statImages}
            </div>
            <div className="font-bold text-sm">
              {stats.tables} / {stats.images}
            </div>
          </div>
        </div>
      </div>

      {/* Page Setup & Format Info */}
      <div className={`${cardCls} text-xs`}>
        <div className="flex items-center justify-between">
          <span className="opacity-70">{t.sourceFormatLabel}</span>
          <span className="font-mono font-semibold uppercase">
            {doc.sourceFormat}
            {doc.metadata.originalHwpVersion ? ` (${doc.metadata.originalHwpVersion})` : ''}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="opacity-70">{t.pageSizeLabel}</span>
          <span className="font-mono">
            {doc.pageSetup.widthMm}×{doc.pageSetup.heightMm} mm
          </span>
        </div>
      </div>

      {/* Warnings */}
      <div className={cardCls}>
        <div className="text-[11px] font-semibold opacity-75">{t.warningsLabel}</div>
        {doc.warnings.length === 0 ? (
          <div className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t.noWarnings}</span>
          </div>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {doc.warnings.map((w, idx) => (
              <li
                key={idx}
                className={`p-2 rounded-lg border flex items-start gap-1.5 ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
};

import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { DanDocument, documentToHtml, htmlToDocument } from '../engine';
import { Language, Theme } from '../types';
import { translations } from '../i18n/translations';

export interface DocumentCanvasHandle {
  getDocument: () => DanDocument;
  execFormat: (cmd: string, value?: string) => void;
  applyFontSizePt: (pt: number) => void;
  insertTable: (rows: number, cols: number) => void;
  insertImage: (dataUrl: string, alt?: string) => void;
  addTableRow: () => void;
  addTableCol: () => void;
  deleteTableRow: () => void;
}

interface DocumentCanvasProps {
  theme: Theme;
  lang: Language;
  doc: DanDocument;
  docRevision: number;
  zoom: number;
  onContentChange: (updatedDoc: DanDocument) => void;
  onDropFile: (file: File) => void;
}

export const DocumentCanvas = forwardRef<DocumentCanvasHandle, DocumentCanvasProps>(
  ({ theme, lang, doc, docRevision, zoom, onContentChange, onDropFile }, ref) => {
    const t = translations[lang];
    const isLight = theme === 'fresh-white';
    const editorRef = useRef<HTMLDivElement>(null);
    const isComposingRef = useRef(false);
    const lastSyncedHtmlRef = useRef<string>('');
    const latestDocRef = useRef<DanDocument>(doc);
    latestDocRef.current = doc;

    const [isDragging, setIsDragging] = useState(false);

    // Only hydrate DOM when document revision changes (new/open/sample), never during typing
    useEffect(() => {
      if (!editorRef.current) return;
      editorRef.current.innerHTML = documentToHtml(doc);
      lastSyncedHtmlRef.current = editorRef.current.innerHTML;
    }, [docRevision]);

    const syncNow = () => {
      if (!editorRef.current) return;
      const curHtml = editorRef.current.innerHTML;
      if (curHtml === lastSyncedHtmlRef.current) return;
      lastSyncedHtmlRef.current = curHtml;
      const updated = htmlToDocument(curHtml, latestDocRef.current);
      onContentChange(updated);
    };

    const findAncestorTag = (tagName: string): HTMLElement | null => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return null;
      let node: Node | null = sel.anchorNode;
      while (node && node !== editorRef.current) {
        if (node.nodeType === 1 && (node as HTMLElement).tagName.toLowerCase() === tagName) {
          return node as HTMLElement;
        }
        node = node.parentNode;
      }
      return null;
    };

    useImperativeHandle(ref, () => ({
      getDocument: () => {
        if (!editorRef.current) return latestDocRef.current;
        return htmlToDocument(editorRef.current.innerHTML, latestDocRef.current);
      },
      execFormat: (cmd: string, value?: string) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(cmd, false, value);
        syncNow();
      },
      applyFontSizePt: (pt: number) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && !sel.getRangeAt(0).collapsed) {
          const range = sel.getRangeAt(0);
          const span = document.createElement('span');
          span.style.fontSize = `${pt}pt`;
          try {
            range.surroundContents(span);
          } catch {
            const frag = range.extractContents();
            span.appendChild(frag);
            range.insertNode(span);
          }
          sel.removeAllRanges();
          const after = document.createRange();
          after.selectNodeContents(span);
          sel.addRange(after);
        } else {
          document.execCommand('fontSize', false, '3');
          const fonts = editorRef.current.querySelectorAll('font[size="3"]');
          fonts.forEach((f) => {
            const span = document.createElement('span');
            span.style.fontSize = `${pt}pt`;
            span.innerHTML = f.innerHTML;
            f.replaceWith(span);
          });
        }
        syncNow();
      },
      insertTable: (rows: number, cols: number) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        const rCount = Math.max(1, Math.min(20, rows));
        const cCount = Math.max(1, Math.min(12, cols));
        const trs = Array.from({ length: rCount })
          .map((_, rIdx) => {
            const tds = Array.from({ length: cCount })
              .map((__, cIdx) => {
                const bg = rIdx === 0 ? ' style="background-color: #EEF2FF"' : '';
                const txt = rIdx === 0 ? `항목 ${cIdx + 1}` : '<br>';
                return `<td${bg}><p>${txt}</p></td>`;
              })
              .join('');
            return `<tr>${tds}</tr>`;
          })
          .join('');
        document.execCommand('insertHTML', false, `<table><tbody>${trs}</tbody></table><p><br></p>`);
        syncNow();
      },
      insertImage: (dataUrl: string, alt = 'image') => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        const safeAlt = alt.replace(/"/g, '&quot;');
        document.execCommand(
          'insertHTML',
          false,
          `<p><img src="${dataUrl}" alt="${safeAlt}" style="max-width: 100%; width: 380px; height: auto;" /></p>`
        );
        syncNow();
      },
      addTableRow: () => {
        const tr = findAncestorTag('tr') as HTMLTableRowElement | null;
        if (!tr || !tr.parentElement) return;
        const colCount = tr.cells.length || 1;
        const newTr = document.createElement('tr');
        for (let i = 0; i < colCount; i += 1) {
          const td = document.createElement('td');
          td.innerHTML = '<p><br></p>';
          newTr.appendChild(td);
        }
        tr.after(newTr);
        syncNow();
      },
      addTableCol: () => {
        const table = findAncestorTag('table') as HTMLTableElement | null;
        if (!table) return;
        for (const row of Array.from(table.rows)) {
          const td = document.createElement('td');
          td.innerHTML = '<p><br></p>';
          row.appendChild(td);
        }
        syncNow();
      },
      deleteTableRow: () => {
        const tr = findAncestorTag('tr') as HTMLTableRowElement | null;
        const table = findAncestorTag('table') as HTMLTableElement | null;
        if (!tr || !table) return;
        if (table.rows.length <= 1) {
          table.remove();
        } else {
          tr.remove();
        }
        syncNow();
      },
    }));

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isDragging) setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) onDropFile(file);
    };

    const widthPx = Math.round((doc.pageSetup.widthMm || 210) * 3.7795275591);
    const minHeightPx = Math.round((doc.pageSetup.heightMm || 297) * 3.7795275591);
    const padTopPx = Math.round((doc.pageSetup.marginTopMm || 20) * 3.7795275591);
    const padBottomPx = Math.round((doc.pageSetup.marginBottomMm || 20) * 3.7795275591);
    const padLeftPx = Math.round((doc.pageSetup.marginLeftMm || 20) * 3.7795275591);
    const padRightPx = Math.round((doc.pageSetup.marginRightMm || 20) * 3.7795275591);

    return (
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`dan-print-container relative flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start ${
          isLight ? 'bg-slate-200/70' : 'bg-[#090A10]/60'
        }`}
      >
        {isDragging && (
          <div className="no-print fixed inset-0 z-40 bg-indigo-600/20 backdrop-blur-xs border-4 border-dashed border-pink-400 flex flex-col items-center justify-center pointer-events-none">
            <div
              className={`p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-3 ${
                isLight ? 'bg-white text-slate-900' : 'bg-[#12131D] text-white'
              }`}
            >
              <UploadCloud className="w-12 h-12 text-pink-500 animate-bounce" />
              <div className="text-lg font-bold">{t.dropHintTitle}</div>
              <div className="text-xs opacity-75">{t.dropHintSub}</div>
            </div>
          </div>
        )}

        <div
          className="dan-paper-wrapper origin-top transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            marginBottom: `${Math.max(0, (zoom - 1) * minHeightPx)}px`,
          }}
        >
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            onCompositionStart={() => {
              isComposingRef.current = true;
            }}
            onCompositionEnd={() => {
              isComposingRef.current = false;
              syncNow();
            }}
            onInput={() => {
              if (!isComposingRef.current) syncNow();
            }}
            onBlur={() => syncNow()}
            className="dan-paper-sheet rounded-sm shadow-2xl border border-slate-300/80"
            style={{
              width: `${widthPx}px`,
              minHeight: `${minHeightPx}px`,
              padding: `${padTopPx}px ${padRightPx}px ${padBottomPx}px ${padLeftPx}px`,
            }}
          />
        </div>
      </div>
    );
  }
);
DocumentCanvas.displayName = 'DocumentCanvas';

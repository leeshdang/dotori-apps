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
  Share2,
  Printer,
  Save,
  Cloud,
  ExternalLink,
  Mail,
  FileDown,
} from 'lucide-react';
import { AppTheme, Language, LoadedFile, PDFPageInfo } from '../types';
import {
  downloadFile,
  exportModifiedPagesPdf,
  formatBytes,
  renderHighResPageDataUrl,
  saveWithNativePrompt,
} from '../utils/pdfEngine';

interface SharePanelProps {
  pages: PDFPageInfo[];
  loadedFiles: LoadedFile[];
  lang: Language;
  theme: AppTheme;
}

export const SharePanel: React.FC<SharePanelProps> = ({
  pages,
  loadedFiles,
  theme,
}) => {
  const isLight = theme === 'fresh-white';
  const [isBusy, setIsBusy] = useState(false);

  const activeFile = loadedFiles[0];
  const cardCls = isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#12131D]/90 border-white/10 text-gray-200';

  const getCurrentPdfBytes = async (): Promise<Uint8Array> => {
    const map = new Map<string, LoadedFile>();
    loadedFiles.forEach((f) => map.set(f.id, f));
    return exportModifiedPagesPdf(pages, map);
  };

  const handleSaveAs = async () => {
    if (pages.length === 0) return;
    setIsBusy(true);
    try {
      const bytes = await getCurrentPdfBytes();
      const name = activeFile?.name || 'dotori_document.pdf';
      await saveWithNativePrompt(bytes, name, 'application/pdf', 'PDF Documents|*.pdf|All Files|*.*');
    } finally {
      setIsBusy(false);
    }
  };

  const handleQuickDownload = async () => {
    if (pages.length === 0) return;
    setIsBusy(true);
    try {
      const bytes = await getCurrentPdfBytes();
      downloadFile(bytes, activeFile?.name || 'dotori_document.pdf');
    } finally {
      setIsBusy(false);
    }
  };

  const handlePrint = async () => {
    if (pages.length === 0) return;
    setIsBusy(true);
    try {
      const imgs: string[] = [];
      for (const pg of pages) {
        const f = loadedFiles.find((lf) => lf.id === pg.fileId) || activeFile;
        const r = await renderHighResPageDataUrl(f.data, pg.originalPageIndex + 1, 1.8, f.password);
        imgs.push(r.dataUrl);
      }
      const win = window.open('', '_blank', 'width=900,height=700');
      if (!win) {
        window.print();
        return;
      }
      win.document.write(
        `<!DOCTYPE html><html><head><title>${activeFile?.name || 'PDF'}</title><style>@page{margin:0;}body{margin:0;background:#fff;}img{width:100%;height:auto;display:block;page-break-after:always;}</style></head><body>${imgs
          .map((src) => `<img src="${src}"/>`)
          .join('')}</body></html>`
      );
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 350);
    } finally {
      setIsBusy(false);
    }
  };

  const handleSystemShare = async () => {
    if (pages.length === 0) return;
    setIsBusy(true);
    try {
      const bytes = await getCurrentPdfBytes();
      const file = new File([bytes.buffer as ArrayBuffer], activeFile?.name || 'document.pdf', {
        type: 'application/pdf',
      });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: file.name,
          files: [file],
        });
      } else {
        await saveWithNativePrompt(bytes, file.name, 'application/pdf', 'PDF Documents|*.pdf|All Files|*.*');
      }
    } catch {
      // User cancelled share sheet
    } finally {
      setIsBusy(false);
    }
  };

  const openExternal = (url: string) => {
    const api = (window as any).electronAPI;
    if (api?.openExternal) api.openExternal(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex flex-col h-full gap-4 max-w-4xl mx-auto w-full overflow-y-auto pb-6">
      <div>
        <h2 className="text-base font-bold flex items-center gap-2">
          <Share2 className="w-5 h-5 text-sky-400" />
          <span>인쇄 · 파일 저장 · 클라우드 공유</span>
        </h2>
        <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
          현재 편집된 문서를 인쇄하거나 PC/클라우드 드라이브에 안전하게 저장하고 공유하세요.
        </p>
      </div>

      {activeFile && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between ${cardCls}`}>
          <div>
            <div className="text-sm font-bold">{activeFile.name}</div>
            <div className="text-xs opacity-65 mt-0.5">
              총 {pages.length} 페이지 · 원본 크기 {formatBytes(activeFile.size)}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-500">
            로컬 RAM 안전 보관 중
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          disabled={isBusy || pages.length === 0}
          onClick={handleSaveAs}
          className={`p-5 rounded-2xl border text-left hover:border-pink-500 transition cursor-pointer disabled:opacity-40 ${cardCls}`}
        >
          <Save className="w-7 h-7 text-pink-500 mb-2" />
          <div className="text-sm font-bold">다른 이름으로 저장 (PC / 동기화 폴더)</div>
          <p className="text-xs opacity-70 mt-1">
            PC 폴더 또는 Windows에 연결된 OneDrive · Google Drive 로컬 동기화 폴더에 직접 저장합니다.
          </p>
        </button>

        <button
          disabled={isBusy || pages.length === 0}
          onClick={handleQuickDownload}
          className={`p-5 rounded-2xl border text-left hover:border-indigo-500 transition cursor-pointer disabled:opacity-40 ${cardCls}`}
        >
          <FileDown className="w-7 h-7 text-indigo-400 mb-2" />
          <div className="text-sm font-bold">다운로드 폴더로 즉시 내보내기</div>
          <p className="text-xs opacity-70 mt-1">
            현재 편집 상태(회전/페이지순서 포함) 그대로 즉시 다운로드합니다.
          </p>
        </button>

        <button
          disabled={isBusy || pages.length === 0}
          onClick={handlePrint}
          className={`p-5 rounded-2xl border text-left hover:border-sky-500 transition cursor-pointer disabled:opacity-40 ${cardCls}`}
        >
          <Printer className="w-7 h-7 text-sky-400 mb-2" />
          <div className="text-sm font-bold">고화질 인쇄 / PDF 프린터 출력</div>
          <p className="text-xs opacity-70 mt-1">
            전체 페이지를 고해상도로 렌더링해 프린터로 인쇄하거나 시스템 인쇄 대화상자를 엽니다.
          </p>
        </button>

        <button
          disabled={isBusy || pages.length === 0}
          onClick={handleSystemShare}
          className={`p-5 rounded-2xl border text-left hover:border-emerald-500 transition cursor-pointer disabled:opacity-40 ${cardCls}`}
        >
          <Mail className="w-7 h-7 text-emerald-500 mb-2" />
          <div className="text-sm font-bold">Windows 공유 / 이메일 첨부용 저장</div>
          <p className="text-xs opacity-70 mt-1">
            Windows 공유 시트를 호출하거나 첨부하기 쉬운 파일로 저장합니다.
          </p>
        </button>
      </div>

      {/* Cloud Quick Connectors */}
      <div className={`p-5 rounded-2xl border space-y-3 ${cardCls}`}>
        <div className="flex items-center gap-2 text-sm font-bold">
          <Cloud className="w-4 h-4 text-sky-400" />
          <span>클라우드 드라이브 바로 열기 (로컬 저장 후 드래그 업로드)</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            ['Google Drive', 'https://drive.google.com/drive/my-drive'],
            ['Microsoft OneDrive', 'https://onedrive.live.com/'],
            ['Dropbox', 'https://www.dropbox.com/home'],
            ['NAVER MYBOX', 'https://mybox.naver.com/'],
          ].map(([name, url]) => (
            <button
              key={name}
              onClick={() => openExternal(url)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
              }`}
            >
              <span>{name}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

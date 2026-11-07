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
  RotateCw, 
  RotateCcw, 
  Trash2, 
  ArrowLeft, 
  ArrowRight, 
  CheckSquare, 
  Square,
  Download,
  FileCheck
} from 'lucide-react';
import { PDFPageInfo, Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';

interface PageGridProps {
  pages: PDFPageInfo[];
  lang: Language;
  theme: AppTheme;
  onRotatePage: (pageId: string, delta: number) => void;
  onDeletePages: (pageIds: string[]) => void;
  onMovePage: (index: number, direction: 'up' | 'down') => void;
  onToggleSelectPage: (pageId: string) => void;
  onSelectAll: (select: boolean) => void;
  onExportModified: (selectedOnly: boolean) => void;
}

export const PageGrid: React.FC<PageGridProps> = ({
  pages,
  lang,
  theme,
  onRotatePage,
  onDeletePages,
  onMovePage,
  onToggleSelectPage,
  onSelectAll,
  onExportModified,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';
  const selectedPages = pages.filter((p) => p.selected);
  const hasSelected = selectedPages.length > 0;
  const allSelected = pages.length > 0 && selectedPages.length === pages.length;

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Action Toolbar */}
      <div className={`p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 border backdrop-blur-xl ${
        isLight
          ? 'bg-white/90 border-slate-200 text-slate-800 shadow-sm'
          : 'bg-[#12131D]/90 border-white/10 text-gray-200'
      }`}>
        {/* Selection Tools */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectAll(!allSelected)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
            }`}
          >
            {allSelected ? <CheckSquare className="w-4 h-4 text-pink-500" /> : <Square className="w-4 h-4 text-gray-400" />}
            <span>{allSelected ? t.deselectAll : t.selectAll}</span>
          </button>

          <span className={`text-xs px-2 py-1 rounded-lg ${isLight ? 'bg-slate-100 text-slate-600' : 'bg-white/5 text-gray-400'}`}>
            {t.totalPages.replace('{count}', String(pages.length))} 
            {hasSelected && ` (${selectedPages.length} 선택됨)`}
          </span>
        </div>

        {/* Edit & Export Actions */}
        <div className="flex items-center gap-2">
          {hasSelected && (
            <>
              {/* Rotate Left 90 */}
              <button
                onClick={() => {
                  selectedPages.forEach((p) => onRotatePage(p.id, -90));
                }}
                className={`p-2 rounded-xl transition cursor-pointer ${
                  isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
                }`}
                title={t.rotateLeft}
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Rotate Right 90 */}
              <button
                onClick={() => {
                  selectedPages.forEach((p) => onRotatePage(p.id, 90));
                }}
                className={`p-2 rounded-xl transition cursor-pointer ${
                  isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-200'
                }`}
                title={t.rotateRight}
              >
                <RotateCw className="w-4 h-4" />
              </button>

              {/* Delete Selected */}
              <button
                onClick={() => onDeletePages(selectedPages.map((p) => p.id))}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30 transition cursor-pointer"
                title={t.deleteSelected}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.deleteSelected}</span>
              </button>

              {/* Extract Selected */}
              <button
                onClick={() => onExportModified(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 border border-sky-500/30 transition cursor-pointer"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>{t.extractSelected}</span>
              </button>
            </>
          )}

          {/* Export Full Modified Document */}
          <button
            onClick={() => onExportModified(false)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-md shadow-pink-500/20 hover:opacity-95 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.downloadPdf}</span>
          </button>
        </div>
      </div>

      {/* Pages Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-6">
          {pages.map((page, index) => {
            return (
              <div
                key={page.id}
                onClick={() => onToggleSelectPage(page.id)}
                className={`group relative flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer ${
                  page.selected
                    ? 'ring-2 ring-pink-500 border-pink-500 bg-pink-500/10'
                    : isLight
                    ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-sm hover:shadow-md'
                    : 'bg-[#12131D] border-white/10 hover:border-white/30 shadow-lg'
                }`}
              >
                {/* Page Number Badge & Checkbox */}
                <div className="w-full flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSelectPage(page.id);
                      }}
                      className="text-pink-500"
                    >
                      {page.selected ? (
                        <CheckSquare className="w-4 h-4 fill-pink-500 text-white" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                    <span className="font-mono text-xs font-bold">
                      {index + 1}
                    </span>
                  </div>

                  {/* Move Page Left/Right Buttons */}
                  <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMovePage(index, 'up');
                      }}
                      className="p-1 rounded-md hover:bg-black/10 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={index === pages.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMovePage(index, 'down');
                      }}
                      className="p-1 rounded-md hover:bg-black/10 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Thumbnail Preview with Rotation */}
                <div className="w-full aspect-3/4 flex items-center justify-center overflow-hidden rounded-xl bg-slate-800/10 dark:bg-black/20 p-1">
                  <img
                    src={page.thumbnailUrl}
                    alt={`Page ${index + 1}`}
                    style={{
                      transform: `rotate(${page.rotation}deg)`,
                      transition: 'transform 0.2s ease',
                    }}
                    className="max-h-full max-w-full object-contain shadow-xs pointer-events-none"
                  />
                </div>

                {/* Single Page Actions on Hover */}
                <div className="w-full flex items-center justify-between mt-2 pt-2 border-t border-dashed border-gray-400/20 text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRotatePage(page.id, 90);
                      }}
                      className="p-1 rounded-lg hover:bg-black/10 text-indigo-400 transition cursor-pointer"
                      title={t.rotateRight}
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-[10px] text-gray-400 truncate max-w-[80px]" title={page.fileName}>
                    {page.fileName}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePages([page.id]);
                    }}
                    className="p-1 rounded-lg hover:bg-rose-500/20 text-rose-400 transition cursor-pointer"
                    title={t.deleteSelected}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};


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

import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Download,
  Trash2,
  CheckCircle2,
  Sparkles,
  Layers,
  RefreshCw,
  FolderArchive,
  Shield,
  Maximize2,
  FileImage,
} from 'lucide-react';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { FileCard } from './components/FileCard';
import { PreviewModal } from './components/PreviewModal';
import { AboutModal } from './components/AboutModal';
import { LegalNoticeModal } from './components/LegalNoticeModal';
import { ImageFileItem, Language, TargetFormat, Theme, ViewMode } from './types';
import { translations } from './i18n/translations';
import { convertImage, loadImageElement } from './utils/imageConverter';
import { downloadAllAsZip, downloadSingleImage } from './utils/zipUtils';

export const App: React.FC = () => {
  // Theme state
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('dotori_theme');
    return saved === 'fresh-white' ? 'fresh-white' : 'dotori';
  });

  // Language state
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('dotori_lang') as Language;
    return saved && ['ko', 'en', 'ja', 'zh'].includes(saved) ? saved : 'ko';
  });

  // Terms agreement state
  const [termsAgreed, setTermsAgreed] = useState<boolean>(() => {
    return localStorage.getItem('dotori_terms_agreed') === 'true';
  });

  // View mode (Desktop vs Smartphone frame view)
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');

  // Modals state
  const [aboutOpen, setAboutOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<ImageFileItem | null>(null);

  // Conversion items state
  const [items, setItems] = useState<ImageFileItem[]>([]);
  const [isConverting, setIsConverting] = useState(false);

  const t = translations[lang] || translations.ko;
  const isLight = theme === 'fresh-white';

  // Apply theme to DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  // Apply lang to localStorage
  const handleSelectLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  // Terms agreement handler
  const handleAgreeTerms = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    setTermsAgreed(true);
  };

  // Add files to queue
  const handleAddFiles = useCallback(async (files: File[]) => {
    const newItems: ImageFileItem[] = [];

    for (const file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const previewUrl = URL.createObjectURL(file);

      // Default target format: if original is already PNG, convert to JPG; otherwise default to JPG
      const defaultTarget: TargetFormat = ext === 'png' ? 'jpeg' : 'jpeg';

      const item: ImageFileItem = {
        id: `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        file,
        name: file.name,
        originalFormat: ext.toUpperCase(),
        originalSize: file.size,
        originalWidth: 0,
        originalHeight: 0,
        previewUrl,
        targetFormat: defaultTarget,
        status: 'idle',
        progress: 0,
      };

      // Asynchronously fetch natural dimensions
      loadImageElement(file)
        .then(({ width, height }) => {
          setItems((prev) =>
            prev.map((it) => (it.id === item.id ? { ...it, originalWidth: width, originalHeight: height } : it))
          );
        })
        .catch((err) => {
          console.warn('Could not read image dimensions:', err);
        });

      newItems.push(item);
    }

    setItems((prev) => [...prev, ...newItems]);
  }, []);

  // Clipboard paste listener (Ctrl + V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const clipboardItems = e.clipboardData?.items;
      if (!clipboardItems) return;

      const pastedFiles: File[] = [];
      for (let i = 0; i < clipboardItems.length; i++) {
        const item = clipboardItems[i];
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          if (file) pastedFiles.push(file);
        }
      }

      if (pastedFiles.length > 0) {
        handleAddFiles(pastedFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleAddFiles]);

  // Convert single item
  const handleConvertSingle = async (id: string, overrideFormat?: TargetFormat) => {
    const targetItem = items.find((it) => it.id === id);
    if (!targetItem) return;

    const formatToUse = overrideFormat || targetItem.targetFormat;

    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, status: 'converting', progress: 10, errorMessage: undefined, targetFormat: formatToUse }
          : it
      )
    );

    try {
      const result = await convertImage(targetItem.file, formatToUse, (progress) => {
        setItems((prev) =>
          prev.map((it) => (it.id === id ? { ...it, progress } : it))
        );
      });

      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? {
                ...it,
                status: 'completed',
                progress: 100,
                convertedBlob: result.blob,
                convertedUrl: result.url,
                convertedSize: result.size,
                convertedWidth: result.width,
                convertedHeight: result.height,
                convertedFileName: result.fileName,
              }
            : it
        )
      );
    } catch (err: any) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, status: 'error', progress: 0, errorMessage: err.message || '변환 실패' }
            : it
        )
      );
    }
  };

  // Convert all items
  const handleConvertAll = async (bulkFormat?: TargetFormat) => {
    if (items.length === 0 || isConverting) return;
    setIsConverting(true);

    let successCount = 0;

    for (const item of items) {
      const formatToUse = bulkFormat || item.targetFormat;
      try {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, status: 'converting', progress: 20, targetFormat: formatToUse }
              : it
          )
        );

        const result = await convertImage(item.file, formatToUse);

        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? {
                  ...it,
                  status: 'completed',
                  progress: 100,
                  convertedBlob: result.blob,
                  convertedUrl: result.url,
                  convertedSize: result.size,
                  convertedWidth: result.width,
                  convertedHeight: result.height,
                  convertedFileName: result.fileName,
                  targetFormat: formatToUse,
                }
              : it
          )
        );
        successCount++;
      } catch (err: any) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, status: 'error', progress: 0, errorMessage: err.message || '변환 실패' }
              : it
          )
        );
      }
    }

    setIsConverting(false);

    if (successCount > 0) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.75 },
      });
    }
  };

  // Change format for single item
  const handleChangeFormat = (id: string, format: TargetFormat) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === id) {
          // If already converted, mark as idle so user can re-convert to new format
          return {
            ...it,
            targetFormat: format,
            status: 'idle',
            convertedBlob: undefined,
            convertedUrl: undefined,
            convertedSize: undefined,
          };
        }
        return it;
      })
    );
  };

  // Download single item
  const handleDownloadSingle = (id: string) => {
    const item = items.find((it) => it.id === id);
    if (item && item.convertedBlob && item.convertedFileName) {
      downloadSingleImage(item.convertedBlob, item.convertedFileName);
    }
  };

  // Download all as ZIP
  const handleDownloadAllZip = async () => {
    await downloadAllAsZip(items);
  };

  // Remove single item
  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      if (target?.convertedUrl) URL.revokeObjectURL(target.convertedUrl);
      return prev.filter((it) => it.id !== id);
    });
  };

  // Clear all items
  const handleClearAll = () => {
    if (items.length > 0 && window.confirm(t.clearConfirm)) {
      items.forEach((it) => {
        if (it.previewUrl) URL.revokeObjectURL(it.previewUrl);
        if (it.convertedUrl) URL.revokeObjectURL(it.convertedUrl);
      });
      setItems([]);
    }
  };

  const completedCount = items.filter((it) => it.status === 'completed').length;
  const totalCount = items.length;

  return (
    <div
      className={`min-h-[100dvh] flex flex-col font-['Inter','Noto_Sans_KR',sans-serif] transition-colors duration-200 overflow-hidden ${
        isLight ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#0A0A0F] text-gray-100'
      }`}
    >
      {/* Header */}
      <Header
        theme={theme}
        onSelectTheme={setTheme}
        currentLang={lang}
        onSelectLang={handleSelectLang}
        onOpenLegal={() => setLegalOpen(true)}
        onOpenAbout={() => setAboutOpen(true)}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode(viewMode === 'desktop' ? 'mobile' : 'desktop')}
        isConverting={isConverting}
        completedCount={completedCount}
        totalCount={totalCount}
        onConvertAll={() => handleConvertAll()}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center p-3 sm:p-6">
        <div
          className={`w-full transition-all duration-300 flex flex-col gap-5 ${
            viewMode === 'mobile'
              ? 'max-w-[420px] my-4 rounded-[40px] border-4 border-slate-700 shadow-2xl p-4 bg-[#12131D]'
              : 'max-w-5xl'
          }`}
        >
          {/* Top Value Proposition Banner */}
          <div
            className={`rounded-3xl p-5 sm:p-6 border relative overflow-hidden transition-all duration-200 ${
              isLight
                ? 'bg-gradient-to-r from-pink-500/10 via-indigo-500/5 to-sky-500/10 border-pink-200/80 shadow-sm'
                : 'bg-gradient-to-r from-pink-500/15 via-indigo-600/10 to-sky-500/15 border-white/10'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-pink-500/25">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h2 className={`text-base sm:text-lg font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {t.guaranteeTitle}
                  </h2>
                  <p className={`text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed ${isLight ? 'text-slate-600' : 'text-gray-300'}`}>
                    {t.guaranteeDesc}
                  </p>
                </div>
              </div>

              {/* 100% Local badge */}
              <div
                className={`hidden lg:flex flex-col items-end shrink-0 px-4 py-2.5 rounded-2xl border text-right ${
                  isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-black/30 border-white/10 text-gray-300'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                  <Shield className="w-4 h-4" />
                  Zero Data Collection
                </span>
                <span className="text-[11px] text-gray-400 font-medium">서버 업로드 없음 (100% 로컬)</span>
              </div>
            </div>
          </div>

          {/* If no files loaded yet: Big DropZone */}
          {items.length === 0 ? (
            <DropZone lang={lang} theme={theme} onFilesAdded={handleAddFiles} />
          ) : (
            <div className="flex flex-col gap-4">
              {/* Compact Add Files Bar */}
              <DropZone lang={lang} theme={theme} onFilesAdded={handleAddFiles} compact />

              {/* Batch Actions Bar */}
              <div
                className={`p-3 sm:p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                  isLight
                    ? 'bg-white border-slate-200 shadow-sm'
                    : 'bg-[#12131D]/90 border-white/10'
                }`}
              >
                {/* Left: Counts */}
                <div className="flex items-center gap-3">
                  <span className={`text-xs sm:text-sm font-extrabold ${isLight ? 'text-slate-800' : 'text-white'}`}>
                    총 {totalCount}개 파일
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    {completedCount}개 완료
                  </span>
                </div>

                {/* Right: Batch Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Bulk JPG */}
                  <button
                    type="button"
                    onClick={() => handleConvertAll('jpeg')}
                    disabled={isConverting}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-90 text-white shadow-sm transition cursor-pointer flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isConverting ? 'animate-spin' : ''}`} />
                    <span>전체 JPG로 변환 (100% 품질)</span>
                  </button>

                  {/* Bulk PNG */}
                  <button
                    type="button"
                    onClick={() => handleConvertAll('png')}
                    disabled={isConverting}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 active:scale-95 disabled:opacity-50 ${
                      isLight
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                        : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
                    }`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isConverting ? 'animate-spin' : ''}`} />
                    <span>전체 PNG로 변환 (무손실)</span>
                  </button>

                  {/* Download All ZIP */}
                  {completedCount > 0 && (
                    <button
                      type="button"
                      onClick={handleDownloadAllZip}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 transition cursor-pointer flex items-center gap-1.5 active:scale-95"
                    >
                      <FolderArchive className="w-3.5 h-3.5" />
                      <span>{t.downloadAllZip}</span>
                    </button>
                  )}

                  {/* Clear All */}
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={isConverting}
                    className={`p-2 rounded-xl transition cursor-pointer ${
                      isLight
                        ? 'hover:bg-rose-100 text-slate-400 hover:text-rose-600'
                        : 'hover:bg-rose-500/20 text-gray-400 hover:text-rose-400'
                    }`}
                    title={t.clearAll}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Files List */}
              <div className="flex flex-col gap-2.5">
                {items.map((item) => (
                  <FileCard
                    key={item.id}
                    item={item}
                    lang={lang}
                    theme={theme}
                    onConvertSingle={(id) => handleConvertSingle(id)}
                    onDownloadSingle={(id) => handleDownloadSingle(id)}
                    onRemove={(id) => handleRemoveItem(id)}
                    onChangeFormat={(id, fmt) => handleChangeFormat(id, fmt)}
                    onPreview={(it) => setPreviewItem(it)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Preview Modal */}
      {previewItem && (
        <PreviewModal
          item={previewItem}
          lang={lang}
          theme={theme}
          onClose={() => setPreviewItem(null)}
          onDownload={() => {
            if (previewItem.convertedBlob && previewItem.convertedFileName) {
              downloadSingleImage(previewItem.convertedBlob, previewItem.convertedFileName);
            }
          }}
        />
      )}

      {/* About Modal */}
      {aboutOpen && (
        <AboutModal
          lang={lang}
          theme={theme}
          onClose={() => setAboutOpen(false)}
          onOpenLegal={() => {
            setAboutOpen(false);
            setLegalOpen(true);
          }}
        />
      )}

      {/* Legal & Terms Modal */}
      {(!termsAgreed || legalOpen) && (
        <LegalNoticeModal
          lang={lang}
          theme={theme}
          isFirstLaunch={!termsAgreed}
          onAgree={handleAgreeTerms}
          onClose={() => setLegalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;


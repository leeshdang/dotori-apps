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

import React, { useState, useEffect } from 'react';
import { 
  FileStack, 
  Combine, 
  FileImage, 
  Stamp, 
  Zap, 
  Trash2,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { Language, AppTheme, ActiveTab, LoadedFile, PDFPageInfo } from './types';
import { translations } from './i18n/translations';
import { Header } from './components/Header';
import { HamburgerMenu } from './components/HamburgerMenu';
import { TermsModal } from './components/TermsModal';
import { AboutModal } from './components/AboutModal';
import { Dropzone } from './components/Dropzone';
import { PageGrid } from './components/PageGrid';
import { MergePanel } from './components/MergePanel';
import { ConvertPanel } from './components/ConvertPanel';
import { StampPanel } from './components/StampPanel';
import { CompressPanel } from './components/CompressPanel';

import { 
  processInputFile, 
  mergePdfs, 
  exportModifiedPagesPdf, 
  downloadFile 
} from './utils/pdfEngine';

export function App() {
  // Theme state
  const [theme, setTheme] = useState<AppTheme>(() => {
    return (localStorage.getItem('dotori_theme') as AppTheme) || 'dotori';
  });

  // Language state
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('dotori_lang') as Language) || 'ko';
  });

  // Phone frame simulation view
  const [isPhoneFrame, setIsPhoneFrame] = useState(false);

  // Status pill state
  const [status, setStatus] = useState<'ready' | 'busy' | 'done' | 'failed'>('ready');

  // Modals & Menu
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isFirstRunTermsOpen, setIsFirstRunTermsOpen] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('pages');

  // PDF Document Data
  const [loadedFiles, setLoadedFiles] = useState<LoadedFile[]>([]);
  const [pages, setPages] = useState<PDFPageInfo[]>([]);

  // First-run terms check
  useEffect(() => {
    const agreed = localStorage.getItem('dotori_terms_agreed');
    if (!agreed) {
      setIsFirstRunTermsOpen(true);
    }
  }, []);

  // Theme attribute synchronization
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  // Language synchronization
  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  // Handle files upload
  const handleFilesSelected = async (files: File[]) => {
    if (files.length === 0) return;
    try {
      setStatus('busy');
      const newLoadedFiles: LoadedFile[] = [];
      const newPages: PDFPageInfo[] = [];

      for (const file of files) {
        const { loadedFile, pages: filePages } = await processInputFile(file);
        newLoadedFiles.push(loadedFile);
        newPages.push(...filePages);
      }

      setLoadedFiles((prev) => [...prev, ...newLoadedFiles]);
      setPages((prev) => [...prev, ...newPages]);
      setStatus('ready');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  // Clear all loaded files
  const handleClearAll = () => {
    setLoadedFiles([]);
    setPages([]);
    setStatus('ready');
  };

  // Page Rotate
  const handleRotatePage = (pageId: string, delta: number) => {
    setPages((prev) =>
      prev.map((p) => {
        if (p.id === pageId) {
          return { ...p, rotation: (p.rotation + delta + 360) % 360 };
        }
        return p;
      })
    );
  };

  // Page Delete
  const handleDeletePages = (pageIds: string[]) => {
    setPages((prev) => prev.filter((p) => !pageIds.includes(p.id)));
  };

  // Page Move
  const handleMovePage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= pages.length) return;

    const newPages = [...pages];
    const [moved] = newPages.splice(index, 1);
    newPages.splice(targetIndex, 0, moved);
    setPages(newPages);
  };

  // Page Select
  const handleToggleSelectPage = (pageId: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === pageId ? { ...p, selected: !p.selected } : p))
    );
  };

  const handleSelectAll = (select: boolean) => {
    setPages((prev) => prev.map((p) => ({ ...p, selected: select })));
  };

  // Export modified pages
  const handleExportModified = async (selectedOnly: boolean) => {
    const targetPages = selectedOnly ? pages.filter((p) => p.selected) : pages;
    if (targetPages.length === 0) return;

    try {
      setStatus('busy');
      const filesMap = new Map<string, LoadedFile>();
      loadedFiles.forEach((f) => filesMap.set(f.id, f));

      const newPdfBytes = await exportModifiedPagesPdf(targetPages, filesMap);
      downloadFile(newPdfBytes, 'dotori_studio_export.pdf');

      confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 } });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  // Merge Action
  const handleMergeFiles = async () => {
    if (loadedFiles.length === 0) return;
    try {
      setStatus('busy');
      const mergedBytes = await mergePdfs(loadedFiles);
      downloadFile(mergedBytes, 'dotori_merged_document.pdf');

      confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 } });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  // File re-ordering for Merge
  const handleMoveMergeFile = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= loadedFiles.length) return;

    const newFiles = [...loadedFiles];
    const [moved] = newFiles.splice(index, 1);
    newFiles.splice(targetIndex, 0, moved);
    setLoadedFiles(newFiles);
  };

  const handleRemoveMergeFile = (fileId: string) => {
    setLoadedFiles((prev) => prev.filter((f) => f.id !== fileId));
    setPages((prev) => prev.filter((p) => p.fileId !== fileId));
  };

  return (
    <div className={`min-h-screen w-screen flex flex-col font-sans transition-colors duration-200 select-none overflow-hidden ${
      isLight ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#0A0A0F] text-gray-100'
    }`}>
      {/* Background Radial Glow Effect for Dotori Theme */}
      {!isLight && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-600/15 blur-3xl" />
          <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-pink-600/10 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-violet-600/15 blur-3xl" />
        </div>
      )}

      {/* Header */}
      <Header
        theme={theme}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onToggleMenu={() => setIsMenuOpen(!isMenuOpen)}
        isPhoneFrame={isPhoneFrame}
        onTogglePhoneFrame={() => setIsPhoneFrame(!isPhoneFrame)}
        status={status}
      />

      {/* Top 7-Standard Hamburger Menu */}
      <HamburgerMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        lang={lang}
        theme={theme}
        onSelectTheme={setTheme}
        onOpenTerms={() => setIsTermsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      {/* Main Container / Smartphone Frame Container */}
      <div className={`flex-1 flex flex-col items-center justify-center p-3 relative z-10 overflow-hidden`}>
        <div className={`flex flex-col h-full w-full transition-all duration-300 ${
          isPhoneFrame 
            ? 'max-w-[420px] max-h-[860px] border-8 border-slate-800 rounded-[44px] shadow-2xl overflow-hidden' 
            : 'max-w-7xl'
        } ${isLight ? 'bg-[#F8FAFC]' : 'bg-transparent'}`}>

          {/* Navigation Bar / Tabs */}
          <div className={`flex items-center justify-between p-2 rounded-2xl mb-3 border backdrop-blur-xl shrink-0 ${
            isLight
              ? 'bg-white/95 border-slate-200 shadow-xs'
              : 'bg-[#12131D]/90 border-white/10'
          }`}>
            <div className="flex items-center gap-1 overflow-x-auto py-0.5">
              <button
                onClick={() => setActiveTab('pages')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'pages'
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <FileStack className="w-3.5 h-3.5" />
                <span>{t.tabPages}</span>
              </button>

              <button
                onClick={() => setActiveTab('merge')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'merge'
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Combine className="w-3.5 h-3.5" />
                <span>{t.tabMerge}</span>
              </button>

              <button
                onClick={() => setActiveTab('convert')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'convert'
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <FileImage className="w-3.5 h-3.5" />
                <span>{t.tabConvert}</span>
              </button>

              <button
                onClick={() => setActiveTab('stamp')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'stamp'
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                <span>{t.tabStamp}</span>
              </button>

              <button
                onClick={() => setActiveTab('compress')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'compress'
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.tabCompress}</span>
              </button>
            </div>

            {/* Clear All Button */}
            {loadedFiles.length > 0 && (
              <button
                onClick={handleClearAll}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.clearAll}</span>
              </button>
            )}
          </div>

          {/* Tab Body View */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            {loadedFiles.length === 0 && activeTab !== 'merge' ? (
              <div className="h-full flex items-center justify-center p-4">
                <Dropzone
                  lang={lang}
                  theme={theme}
                  onFilesSelected={handleFilesSelected}
                />
              </div>
            ) : (
              <>
                {activeTab === 'pages' && (
                  <PageGrid
                    pages={pages}
                    lang={lang}
                    theme={theme}
                    onRotatePage={handleRotatePage}
                    onDeletePages={handleDeletePages}
                    onMovePage={handleMovePage}
                    onToggleSelectPage={handleToggleSelectPage}
                    onSelectAll={handleSelectAll}
                    onExportModified={handleExportModified}
                  />
                )}

                {activeTab === 'merge' && (
                  <MergePanel
                    files={loadedFiles}
                    lang={lang}
                    theme={theme}
                    onFilesSelected={handleFilesSelected}
                    onRemoveFile={handleRemoveMergeFile}
                    onMoveFile={handleMoveMergeFile}
                    onMergeFiles={handleMergeFiles}
                  />
                )}

                {activeTab === 'convert' && (
                  <ConvertPanel
                    files={loadedFiles}
                    lang={lang}
                    theme={theme}
                    setStatus={setStatus}
                  />
                )}

                {activeTab === 'stamp' && (
                  <StampPanel
                    files={loadedFiles}
                    pages={pages}
                    lang={lang}
                    theme={theme}
                    setStatus={setStatus}
                  />
                )}

                {activeTab === 'compress' && (
                  <CompressPanel
                    files={loadedFiles}
                    lang={lang}
                    theme={theme}
                    setStatus={setStatus}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Terms & Copyright Notice Modal */}
      <TermsModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        lang={lang}
        theme={theme}
      />

      {/* Mandatory First-run Terms Modal */}
      <TermsModal
        isOpen={isFirstRunTermsOpen}
        onClose={() => setIsFirstRunTermsOpen(false)}
        lang={lang}
        theme={theme}
        isFirstRun={true}
      />

      {/* About App Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        lang={lang}
        theme={theme}
      />
    </div>
  );
}


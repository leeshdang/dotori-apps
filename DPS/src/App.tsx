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
  Eye,
  PenLine,
  FileStack,
  RefreshCw,
  ScanText,
  ClipboardCheck,
  ShieldCheck,
  Share2,
  Trash2,
  FilePlus2,
  Lock,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { Language, AppTheme, ActiveTab, LoadedFile, PDFPageInfo } from './types';
import { translations } from './i18n/translations';
import { Header } from './components/Header';
import { HamburgerMenu } from './components/HamburgerMenu';
import { TermsModal } from './components/TermsModal';
import { AboutModal } from './components/AboutModal';
import { Dropzone } from './components/Dropzone';
import { CreatePdfModal } from './components/CreatePdfModal';
import { ViewerPanel } from './components/ViewerPanel';
import { EditorPanel } from './components/EditorPanel';
import { PageManagerPanel } from './components/PageManagerPanel';
import { ConvertPanel } from './components/ConvertPanel';
import { OcrPanel } from './components/OcrPanel';
import { FormsPanel } from './components/FormsPanel';
import { SecurityPanel } from './components/SecurityPanel';
import { SharePanel } from './components/SharePanel';

import {
  processInputFile,
  exportModifiedPagesPdf,
  downloadFile,
  createSingleBlankPageFile,
} from './utils/pdfEngine';
import { convertExternalFilesToPdf } from './utils/formatConverters';

export function App() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    return localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
  });

  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('dotori_lang') as Language) || 'ko';
  });

  const [isPhoneFrame, setIsPhoneFrame] = useState(false);
  const [status, setStatus] = useState<'ready' | 'busy' | 'done' | 'failed'>('ready');

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isFirstRunTermsOpen, setIsFirstRunTermsOpen] = useState(false);
  const [isCreatePdfOpen, setIsCreatePdfOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>('viewer');

  const [loadedFiles, setLoadedFiles] = useState<LoadedFile[]>([]);
  const [pages, setPages] = useState<PDFPageInfo[]>([]);

  // Password prompt for encrypted PDFs
  const [pendingEncryptedFile, setPendingEncryptedFile] = useState<File | null>(null);
  const [pdfPasswordInput, setPdfPasswordInput] = useState('');

  const quickOpenInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const agreed = localStorage.getItem('dotori_terms_agreed');
    if (!agreed) {
      setIsFirstRunTermsOpen(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  const handleSelectTheme = (nextTheme: AppTheme) => {
    setTheme(nextTheme);
    localStorage.setItem('dotori_theme_user', nextTheme);
    localStorage.setItem('dotori_theme', nextTheme);
  };

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const loadPdfBytesIntoWorkspace = async (bytes: Uint8Array, fileName: string, replaceAll = false) => {
    const file = new File([bytes.buffer as ArrayBuffer], fileName, { type: 'application/pdf' });
    const { loadedFile, pages: filePages } = await processInputFile(file);
    if (replaceAll) {
      setLoadedFiles([loadedFile]);
      setPages(filePages);
    } else {
      setLoadedFiles((prev) => [...prev, loadedFile]);
      setPages((prev) => [...prev, ...filePages]);
    }
  };

  const handleFilesSelected = async (files: File[], password?: string) => {
    if (files.length === 0) return;
    try {
      setStatus('busy');
      const newLoadedFiles: LoadedFile[] = [];
      const newPages: PDFPageInfo[] = [];

      for (const file of files) {
        const lower = file.name.toLowerCase();
        const isNativePdfOrImg =
          lower.endsWith('.pdf') ||
          /\.(png|jpe?g|webp|bmp|gif|svg)$/i.test(lower) ||
          file.type === 'application/pdf' ||
          file.type.startsWith('image/');

        if (isNativePdfOrImg) {
          try {
            const { loadedFile, pages: filePages } = await processInputFile(file, password);
            newLoadedFiles.push(loadedFile);
            newPages.push(...filePages);
          } catch (err: any) {
            if (err?.name === 'PasswordException' || String(err?.message || '').toLowerCase().includes('password')) {
              setPendingEncryptedFile(file);
              setPdfPasswordInput('');
              setStatus('ready');
              return;
            }
            throw err;
          }
        } else {
          // Document formats (.txt, .md, .html, .rtf, .csv, .xlsx, .docx, .hwpx) -> PDF
          const pdfBytes = await convertExternalFilesToPdf([file]);
          const pdfFile = new File([pdfBytes.buffer as ArrayBuffer], `${file.name.replace(/\.[^.]+$/, '')}.pdf`, {
            type: 'application/pdf',
          });
          const { loadedFile, pages: filePages } = await processInputFile(pdfFile);
          newLoadedFiles.push(loadedFile);
          newPages.push(...filePages);
        }
      }

      setLoadedFiles((prev) => [...prev, ...newLoadedFiles]);
      setPages((prev) => [...prev, ...newPages]);
      setStatus('ready');
    } catch (err) {
      console.error(err);
      setStatus('failed');
      alert('파일을 여는 중 오류가 발생했습니다.');
    }
  };

  const handleSubmitEncryptedPassword = async () => {
    if (!pendingEncryptedFile) return;
    const f = pendingEncryptedFile;
    setPendingEncryptedFile(null);
    await handleFilesSelected([f], pdfPasswordInput);
  };

  const handleClearAll = () => {
    setLoadedFiles([]);
    setPages([]);
    setStatus('ready');
  };

  const handleReplaceWorkspacePdf = async (newBytes: Uint8Array) => {
    const baseName = loadedFiles[0]?.name || 'dotori_document.pdf';
    setStatus('busy');
    try {
      await loadPdfBytesIntoWorkspace(newBytes, baseName, true);
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  // Page Editing Handlers
  const handleRotatePage = (pageId: string, delta: number) => {
    setPages((prev) =>
      prev.map((p) => (p.id === pageId ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p))
    );
  };

  const handleDeletePages = (pageIds: string[]) => {
    setPages((prev) => prev.filter((p) => !pageIds.includes(p.id)));
  };

  const handleDuplicatePages = (pageIds: string[]) => {
    const idSet = new Set(pageIds);
    setPages((prev) => {
      const next: PDFPageInfo[] = [];
      for (const p of prev) {
        next.push(p);
        if (idSet.has(p.id)) {
          next.push({
            ...p,
            id: `${p.id}_copy_${Math.random().toString(36).slice(2, 7)}`,
            selected: false,
          });
        }
      }
      return next;
    });
  };

  const handleReversePages = () => {
    setPages((prev) => [...prev].reverse());
  };

  const handleMovePage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= pages.length) return;
    const newPages = [...pages];
    const [moved] = newPages.splice(index, 1);
    newPages.splice(targetIndex, 0, moved);
    setPages(newPages);
  };

  const handleToggleSelectPage = (pageId: string) => {
    setPages((prev) => prev.map((p) => (p.id === pageId ? { ...p, selected: !p.selected } : p)));
  };

  const handleSelectAll = (select: boolean) => {
    setPages((prev) => prev.map((p) => ({ ...p, selected: select })));
  };

  const handleSelectOddEven = (kind: 'odd' | 'even') => {
    setPages((prev) =>
      prev.map((p, idx) => ({
        ...p,
        selected: kind === 'odd' ? (idx + 1) % 2 === 1 : (idx + 1) % 2 === 0,
      }))
    );
  };

  const handleInsertBlankPage = async () => {
    setStatus('busy');
    try {
      const { loadedFile, page } = await createSingleBlankPageFile('A4');
      setLoadedFiles((prev) => [...prev, loadedFile]);
      setPages((prev) => [...prev, page]);
      setStatus('ready');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  const handleExportModified = async (selectedOnly: boolean) => {
    const targetPages = selectedOnly ? pages.filter((p) => p.selected) : pages;
    if (targetPages.length === 0) return;
    try {
      setStatus('busy');
      const filesMap = new Map<string, LoadedFile>();
      loadedFiles.forEach((f) => filesMap.set(f.id, f));
      const newPdfBytes = await exportModifiedPagesPdf(targetPages, filesMap);
      const base = loadedFiles[0]?.name.replace(/\.pdf$/i, '') || 'dotori_studio';
      downloadFile(newPdfBytes, `${base}_${selectedOnly ? 'extracted' : 'edited'}.pdf`);
      confetti({ particleCount: 75, spread: 60, origin: { y: 0.8 } });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  const navItems: Array<{ id: ActiveTab; icon: any; label: string }> = [
    { id: 'viewer', icon: Eye, label: t.tabViewer },
    { id: 'editor', icon: PenLine, label: t.tabEditor },
    { id: 'pages', icon: FileStack, label: t.tabPages },
    { id: 'convert', icon: RefreshCw, label: t.tabConvert },
    { id: 'ocr', icon: ScanText, label: t.tabOcr },
    { id: 'forms', icon: ClipboardCheck, label: t.tabForms },
    { id: 'security', icon: ShieldCheck, label: t.tabSecurity },
    { id: 'share', icon: Share2, label: t.tabShare },
  ];

  const showDropzoneInstead = loadedFiles.length === 0 && activeTab !== 'convert';

  return (
    <div
      className={`h-screen w-screen flex flex-col font-sans transition-colors duration-200 select-none overflow-hidden ${
        isLight ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#0A0A0F] text-gray-100'
      }`}
    >
      <input
        ref={quickOpenInputRef}
        type="file"
        multiple
        accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp,.gif,.svg,.txt,.md,.html,.htm,.rtf,.csv,.xlsx,.xls,.docx,.hwpx"
        onChange={(e) => {
          if (e.target.files?.length) handleFilesSelected(Array.from(e.target.files));
          e.target.value = '';
        }}
        className="hidden"
      />

      {!isLight && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-600/15 blur-3xl" />
          <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-pink-600/10 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-violet-600/15 blur-3xl" />
        </div>
      )}

      <Header
        theme={theme}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onToggleMenu={() => setIsMenuOpen(!isMenuOpen)}
        isPhoneFrame={isPhoneFrame}
        onTogglePhoneFrame={() => setIsPhoneFrame(!isPhoneFrame)}
        status={status}
      />

      <HamburgerMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        lang={lang}
        theme={theme}
        onSelectTheme={handleSelectTheme}
        onOpenTerms={() => setIsTermsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      <div
        className={`flex-1 min-h-0 flex flex-col items-center ${
          isPhoneFrame ? 'justify-center p-2.5 sm:p-3' : 'justify-start p-2.5 sm:p-3'
        } relative z-10 overflow-hidden`}
      >
        <div
          className={`flex flex-col flex-1 min-h-0 h-full w-full transition-all duration-300 ${
            isPhoneFrame
              ? 'max-w-[420px] max-h-[860px] border-8 border-slate-800 rounded-[44px] shadow-2xl overflow-hidden'
              : 'max-w-[1440px]'
          } ${isLight ? 'bg-[#F8FAFC]' : 'bg-transparent'}`}
        >
          {/* Main 8-Tab Ribbon Navigation (always pinned at top with fixed height) */}
          <div
            className={`h-12 flex items-center justify-between px-2 rounded-2xl mb-2.5 border backdrop-blur-xl shrink-0 gap-2 ${
              isLight
                ? 'bg-white/95 border-slate-200 shadow-xs'
                : 'bg-[#12131D]/90 border-white/10'
            }`}
          >
            <div className="flex items-center gap-1 overflow-x-auto h-full">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                        : isLight
                        ? 'text-slate-600 hover:bg-slate-100'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setIsCreatePdfOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-pink-500/15 text-pink-500 border border-pink-500/25 hover:bg-pink-500/25 transition cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{t.createNewPdf}</span>
              </button>

              {loadedFiles.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.clearAll}</span>
                </button>
              )}
            </div>
          </div>

          {/* Workspace Body */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            {showDropzoneInstead ? (
              <div className="flex-1 min-h-0 flex items-center justify-center p-4">
                <Dropzone
                  lang={lang}
                  theme={theme}
                  onFilesSelected={handleFilesSelected}
                  onCreateNewPdf={() => setIsCreatePdfOpen(true)}
                />
              </div>
            ) : (
              <>
                {activeTab === 'viewer' && (
                  <ViewerPanel
                    pages={pages}
                    loadedFiles={loadedFiles}
                    lang={lang}
                    theme={theme}
                    onOpenNewPdfModal={() => setIsCreatePdfOpen(true)}
                    onOpenFilesClick={() => quickOpenInputRef.current?.click()}
                  />
                )}

                {activeTab === 'editor' && (
                  <EditorPanel
                    pages={pages}
                    loadedFiles={loadedFiles}
                    lang={lang}
                    theme={theme}
                    onApplyEditedPdf={handleReplaceWorkspacePdf}
                  />
                )}

                {activeTab === 'pages' && (
                  <PageManagerPanel
                    pages={pages}
                    loadedFiles={loadedFiles}
                    lang={lang}
                    theme={theme}
                    onRotatePage={handleRotatePage}
                    onDeletePages={handleDeletePages}
                    onDuplicatePages={handleDuplicatePages}
                    onReversePages={handleReversePages}
                    onMovePage={handleMovePage}
                    onToggleSelectPage={handleToggleSelectPage}
                    onSelectAll={handleSelectAll}
                    onSelectOddEven={handleSelectOddEven}
                    onInsertBlankPage={handleInsertBlankPage}
                    onAddFiles={handleFilesSelected}
                    onExportModified={handleExportModified}
                    onApplyCroppedPdf={handleReplaceWorkspacePdf}
                  />
                )}

                {activeTab === 'convert' && (
                  <ConvertPanel
                    files={loadedFiles}
                    lang={lang}
                    theme={theme}
                    setStatus={setStatus}
                    onImportConvertedPdf={async (bytes, name) => {
                      await loadPdfBytesIntoWorkspace(bytes, name, false);
                    }}
                  />
                )}

                {activeTab === 'ocr' && (
                  <OcrPanel
                    pages={pages}
                    loadedFiles={loadedFiles}
                    lang={lang}
                    theme={theme}
                    setStatus={setStatus}
                  />
                )}

                {activeTab === 'forms' && (
                  <FormsPanel
                    pages={pages}
                    loadedFiles={loadedFiles}
                    lang={lang}
                    theme={theme}
                    onApplyFormPdf={handleReplaceWorkspacePdf}
                  />
                )}

                {activeTab === 'security' && (
                  <SecurityPanel
                    pages={pages}
                    loadedFiles={loadedFiles}
                    lang={lang}
                    theme={theme}
                    setStatus={setStatus}
                    onApplyPdfUpdate={handleReplaceWorkspacePdf}
                  />
                )}

                {activeTab === 'share' && (
                  <SharePanel
                    pages={pages}
                    loadedFiles={loadedFiles}
                    lang={lang}
                    theme={theme}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Create New PDF Modal */}
      <CreatePdfModal
        isOpen={isCreatePdfOpen}
        onClose={() => setIsCreatePdfOpen(false)}
        theme={theme}
        onCreatedPdf={async (bytes, name) => {
          await loadPdfBytesIntoWorkspace(bytes, name, loadedFiles.length === 0);
          setActiveTab('viewer');
        }}
      />

      {/* Encrypted PDF Password Prompt Modal */}
      {pendingEncryptedFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl space-y-4 ${
              isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#12131D] border-white/10 text-gray-100'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <Lock className="w-4 h-4 text-pink-500" />
              <span>암호화된 PDF 비밀번호 입력</span>
            </div>
            <p className="text-xs opacity-75">
              <strong>{pendingEncryptedFile.name}</strong> 문서를 열기 위해 암호가 필요합니다.
            </p>
            <input
              type="password"
              autoFocus
              value={pdfPasswordInput}
              onChange={(e) => setPdfPasswordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmitEncryptedPassword();
              }}
              placeholder="비밀번호 입력..."
              className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white'
              }`}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPendingEncryptedFile(null)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/10 cursor-pointer"
              >
                취소
              </button>
              <button
                onClick={handleSubmitEncryptedPassword}
                className="px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 cursor-pointer"
              >
                잠금 해제 및 열기
              </button>
            </div>
          </div>
        </div>
      )}

      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} lang={lang} theme={theme} />
      <TermsModal
        isOpen={isFirstRunTermsOpen}
        onClose={() => setIsFirstRunTermsOpen(false)}
        lang={lang}
        theme={theme}
        isFirstRun={true}
      />
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} lang={lang} theme={theme} />
    </div>
  );
}

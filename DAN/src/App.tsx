import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AboutModal } from './components/AboutModal';
import { DocumentCanvas, DocumentCanvasHandle } from './components/DocumentCanvas';
import { DocumentTabBar } from './components/DocumentTabBar';
import { EditorToolbar } from './components/EditorToolbar';
import { HamburgerMenu } from './components/HamburgerMenu';
import { Header } from './components/Header';
import { InspectorPanel } from './components/InspectorPanel';
import { TermsModal } from './components/TermsModal';
import { UnsavedChangesModal } from './components/UnsavedChangesModal';
import {
  createSampleDocument,
  DanDocument,
  documentToMarkdown,
  documentToPlainText,
  documentToStandaloneHtml,
  getDocumentStats,
  guessImageMimeFromExt,
  openDocumentFile,
  uint8ToBase64,
  writeHwpx,
} from './engine';
import { translations } from './i18n/translations';
import { AppStatus, Language, Theme } from './types';
import {
  extractDirectory,
  getStoredLastSavedDir,
  openFileWithDialog,
  resolvePreferredDirectory,
  saveFileWithDialog,
  setStoredLastSavedDir,
} from './utils/fileSave';
import {
  closeTabInState,
  createNewTabInState,
  nextTabId,
  openDocInState,
  TabCollectionState,
} from './utils/tabManager';

export function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('dotori_theme');
    return saved === 'dotori' ? 'dotori' : 'fresh-white';
  });
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('dotori_lang');
    if (saved === 'ko' || saved === 'en' || saved === 'ja' || saved === 'zh') return saved;
    return 'ko';
  });
  const [isPhoneFrame, setIsPhoneFrame] = useState(false);
  const [status, setStatus] = useState<AppStatus>('ready');
  const [menuOpen, setMenuOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(() => localStorage.getItem('dotori_terms_agreed') !== 'true');
  const [isFirstLaunch, setIsFirstLaunch] = useState(() => localStorage.getItem('dotori_terms_agreed') !== 'true');
  const [aboutOpen, setAboutOpen] = useState(false);

  const [tabState, setTabState] = useState<TabCollectionState>(() => {
    const firstId = nextTabId();
    return {
      tabs: [{ id: firstId, doc: createSampleDocument(), isDirty: false }],
      activeTabId: firstId,
    };
  });
  const [docRevision, setDocRevision] = useState(1);
  const [pendingCloseTabId, setPendingCloseTabId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [showInspector, setShowInspector] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [lastSavedDir, setLastSavedDir] = useState<string | undefined>(() => getStoredLastSavedDir());

  const canvasRef = useRef<DocumentCanvasHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const untitledCounterRef = useRef(1);

  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const activeTab = tabState.tabs.find((x) => x.id === tabState.activeTabId) ?? tabState.tabs[0];
  const doc = activeTab.doc;
  const pendingCloseTab = pendingCloseTabId
    ? tabState.tabs.find((x) => x.id === pendingCloseTabId) ?? null
    : null;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('dotori_lang', lang);
  }, [lang]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const getPreferredDir = () => resolvePreferredDirectory(lastSavedDir, activeTab.openedFileDir);

  const snapshotActiveTab = (state: TabCollectionState): TabCollectionState => {
    if (!canvasRef.current) return state;
    const latestDoc = canvasRef.current.getDocument();
    return {
      ...state,
      tabs: state.tabs.map((tab) =>
        tab.id === state.activeTabId ? { ...tab, doc: latestDoc } : tab
      ),
    };
  };

  const handleSelectTab = (tabId: string) => {
    if (tabId === tabState.activeTabId) return;
    setTabState((prev) => {
      const snapped = snapshotActiveTab(prev);
      return { ...snapped, activeTabId: tabId };
    });
    setDocRevision((r) => r + 1);
  };

  const forceCloseTab = (tabId: string, baseState?: TabCollectionState) => {
    const source = baseState ?? tabState;
    const wasActive = source.activeTabId === tabId;
    const next = closeTabInState(source, tabId, `${t.untitledDoc} ${untitledCounterRef.current}`);
    if (next.tabs.length === 1 && source.tabs.length === 1 && source.tabs[0].id === tabId) {
      untitledCounterRef.current += 1;
    }
    setTabState(next);
    if (wasActive || next.activeTabId !== source.activeTabId) {
      setDocRevision((r) => r + 1);
    }
  };

  const handleRequestCloseTab = (tabId: string) => {
    const snapped = tabId === tabState.activeTabId ? snapshotActiveTab(tabState) : tabState;
    setTabState(snapped);
    const target = snapped.tabs.find((x) => x.id === tabId);
    if (!target) return;
    if (target.isDirty) {
      setPendingCloseTabId(tabId);
      return;
    }
    forceCloseTab(tabId, snapped);
  };

  const openDocumentFromBytes = async (fileName: string, bytes: Uint8Array, sourceDir?: string) => {
    setStatus('busy');
    try {
      const parsed = await openDocumentFile(fileName, bytes);
      setTabState((prev) => openDocInState(snapshotActiveTab(prev), parsed, sourceDir));
      setDocRevision((r) => r + 1);
      setStatus('done');
      showToast(`${t.toastOpened} (${fileName})`);
    } catch (err) {
      console.error(err);
      setStatus('failed');
      showToast(`${t.toastError}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleOpenFile = async (file: File) => {
    const buf = new Uint8Array(await file.arrayBuffer());
    const fileWithPath = file as File & { path?: string };
    const dir = extractDirectory(fileWithPath.path);
    await openDocumentFromBytes(file.name, buf, dir);
  };

  const handleOpenFileTrigger = async () => {
    try {
      const nativeRes = await openFileWithDialog({
        title: '문서 열기',
        filter:
          '지원 문서 (*.hwpx;*.hwp;*.md;*.txt;*.html)|*.hwpx;*.hwp;*.md;*.txt;*.html|HWPX 문서 (*.hwpx)|*.hwpx|HWP 문서 (*.hwp)|*.hwp|Markdown/텍스트 (*.md;*.txt;*.html)|*.md;*.txt;*.html|모든 파일 (*.*)|*.*',
        initialDirectory: getPreferredDir(),
      });
      if (nativeRes === null) {
        fileInputRef.current?.click();
        return;
      }
      if (nativeRes.cancelled || !nativeRes.opened || !nativeRes.bytes || !nativeRes.fileName) {
        return;
      }
      await openDocumentFromBytes(nativeRes.fileName, nativeRes.bytes, nativeRes.directory);
    } catch (err) {
      console.error(err);
      setStatus('failed');
      showToast(`${t.toastError}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleInsertImageTrigger = async () => {
    try {
      const nativeRes = await openFileWithDialog({
        title: '이미지 삽입',
        filter:
          '이미지 파일 (*.png;*.jpg;*.jpeg;*.gif;*.webp;*.bmp)|*.png;*.jpg;*.jpeg;*.gif;*.webp;*.bmp|모든 파일 (*.*)|*.*',
        initialDirectory: getPreferredDir(),
      });
      if (nativeRes === null) {
        const imageInputs = document.querySelectorAll<HTMLInputElement>('input[type="file"][accept="image/*"]');
        imageInputs[0]?.click();
        return;
      }
      if (nativeRes.cancelled || !nativeRes.opened || !nativeRes.bytes || !nativeRes.fileName) {
        return;
      }
      const mime = guessImageMimeFromExt(nativeRes.fileName);
      const dataUrl = `data:${mime};base64,${uint8ToBase64(nativeRes.bytes)}`;
      canvasRef.current?.insertImage(dataUrl, nativeRes.fileName);
    } catch (err) {
      console.error(err);
      showToast(`${t.toastError}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const getBaseFileName = (currentDoc: DanDocument) =>
    (currentDoc.title || currentDoc.sourceFileName || 'document').replace(
      /\.(hwpx|hwp|md|markdown|txt|html?)$/i,
      ''
    );

  const saveDocumentAs = async (
    ext: string,
    mimeType: string,
    description: string,
    successMsg: string,
    buildPayload: (currentDoc: DanDocument) => Promise<Uint8Array | string> | Uint8Array | string,
    updateSourceFileName = false
  ) => {
    setStatus('busy');
    try {
      const targetTabId = tabState.activeTabId;
      const currentDoc = canvasRef.current ? canvasRef.current.getDocument() : doc;
      const payload = await buildPayload(currentDoc);
      const baseName = getBaseFileName(currentDoc);
      const targetName = `${baseName}${ext}`;
      const res = await saveFileWithDialog({
        fileName: targetName,
        data: payload,
        mimeType,
        extension: ext,
        description,
        initialDirectory: getPreferredDir(),
      });
      if (res.cancelled) {
        setStatus('ready');
        return;
      }
      const savedDir = extractDirectory(res.filePath);
      if (savedDir) {
        setLastSavedDir(savedDir);
        setStoredLastSavedDir(savedDir);
      }
      const savedName = res.filePath ? res.filePath.split(/[\\/]/).pop() || targetName : targetName;
      const savedDoc = updateSourceFileName ? { ...currentDoc, sourceFileName: savedName } : currentDoc;
      setTabState((prev) => ({
        ...prev,
        tabs: prev.tabs.map((tab) =>
          tab.id === targetTabId ? { ...tab, doc: savedDoc, isDirty: false } : tab
        ),
      }));
      setStatus('done');
      showToast(`${successMsg} (${savedName})`);
    } catch (err) {
      console.error(err);
      setStatus('failed');
      showToast(`${t.toastError}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleSaveAndClosePendingTab = async () => {
    if (!pendingCloseTab) return;
    setStatus('busy');
    try {
      const targetDoc =
        pendingCloseTab.id === tabState.activeTabId && canvasRef.current
          ? canvasRef.current.getDocument()
          : pendingCloseTab.doc;
      const bytes = await writeHwpx(targetDoc);
      const baseName = getBaseFileName(targetDoc);
      const targetName = `${baseName}.hwpx`;
      const res = await saveFileWithDialog({
        fileName: targetName,
        data: bytes,
        mimeType: 'application/hwp+zip',
        extension: '.hwpx',
        description: 'HWPX 문서',
        initialDirectory: resolvePreferredDirectory(lastSavedDir, pendingCloseTab.openedFileDir),
      });
      if (res.cancelled) {
        setPendingCloseTabId(null);
        setStatus('ready');
        return;
      }
      const savedDir = extractDirectory(res.filePath);
      if (savedDir) {
        setLastSavedDir(savedDir);
        setStoredLastSavedDir(savedDir);
      }
      const savedName = res.filePath ? res.filePath.split(/[\\/]/).pop() || targetName : targetName;
      const closingId = pendingCloseTab.id;
      setPendingCloseTabId(null);
      forceCloseTab(closingId);
      setStatus('done');
      showToast(`${t.toastSavedHwpx} (${savedName})`);
    } catch (err) {
      console.error(err);
      setStatus('failed');
      showToast(`${t.toastError}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleSaveHwpx = () =>
    saveDocumentAs('.hwpx', 'application/hwp+zip', 'HWPX 문서', t.toastSavedHwpx, writeHwpx, true);

  const handleExportHtml = () =>
    saveDocumentAs('.html', 'text/html;charset=utf-8', 'HTML 문서', t.toastExported, documentToStandaloneHtml);

  const handleExportMd = () =>
    saveDocumentAs('.md', 'text/markdown;charset=utf-8', 'Markdown 문서', t.toastExported, documentToMarkdown);

  const handleExportTxt = () =>
    saveDocumentAs('.txt', 'text/plain;charset=utf-8', '텍스트 파일', t.toastExported, documentToPlainText);

  const handleNewDoc = () => {
    const title = `${t.untitledDoc} ${untitledCounterRef.current++}`;
    setTabState((prev) => createNewTabInState(snapshotActiveTab(prev), title));
    setDocRevision((r) => r + 1);
    setStatus('ready');
    showToast(t.toastNewDoc);
  };

  const handleLoadSample = () => {
    setTabState((prev) => openDocInState(snapshotActiveTab(prev), createSampleDocument()));
    setDocRevision((r) => r + 1);
    setStatus('ready');
    showToast(t.toastOpened);
  };

  const handleInsertImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        canvasRef.current?.insertImage(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  // Keyboard shortcuts: Ctrl+S / Ctrl+O
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveHwpx();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleOpenFileTrigger();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const stats = getDocumentStats(doc);

  return (
    <div
      className={`h-screen w-screen flex flex-col overflow-hidden bg-mesh-glow ${
        isLight ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#090A10] text-gray-100'
      }`}
    >
      <Header
        theme={theme}
        lang={lang}
        onLanguageChange={setLang}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        isPhoneFrame={isPhoneFrame}
        onTogglePhoneFrame={() => setIsPhoneFrame((p) => !p)}
        status={status}
        onSaveHwpx={handleSaveHwpx}
      />

      <HamburgerMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        lang={lang}
        onOpenTerms={() => {
          setIsFirstLaunch(false);
          setTermsOpen(true);
        }}
        onOpenAbout={() => setAboutOpen(true)}
        theme={theme}
        onSelectTheme={setTheme}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".hwpx,.hwp,.md,.markdown,.txt,.html,.htm"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleOpenFile(f);
          e.target.value = '';
        }}
      />

      {/* Main Container (supports smartphone frame view toggle) */}
      <div className="flex-1 flex flex-col overflow-hidden items-center justify-center">
        <div
          className={`flex flex-col overflow-hidden transition-all duration-200 ${
            isPhoneFrame
              ? 'w-[410px] max-w-[96vw] h-[94%] rounded-[2.2rem] border-4 border-slate-700 shadow-2xl my-2'
              : 'w-full h-full'
          }`}
        >
          <EditorToolbar
            theme={theme}
            lang={lang}
            zoom={isPhoneFrame ? 0.45 : zoom}
            onZoomChange={setZoom}
            showInspector={showInspector && !isPhoneFrame}
            onToggleInspector={() => setShowInspector((s) => !s)}
            onNewDoc={handleNewDoc}
            onOpenFileClick={handleOpenFileTrigger}
            onSaveHwpx={handleSaveHwpx}
            onExportHtml={handleExportHtml}
            onExportMd={handleExportMd}
            onExportTxt={handleExportTxt}
            onPrintPdf={() => window.print()}
            onExecFormat={(cmd, val) => canvasRef.current?.execFormat(cmd, val)}
            onApplyFontSizePt={(pt) => canvasRef.current?.applyFontSizePt(pt)}
            onInsertTable={(r, c) => canvasRef.current?.insertTable(r, c)}
            onAddTableRow={() => canvasRef.current?.addTableRow()}
            onAddTableCol={() => canvasRef.current?.addTableCol()}
            onDeleteTableRow={() => canvasRef.current?.deleteTableRow()}
            onInsertImageClick={handleInsertImageTrigger}
            onInsertImageFile={handleInsertImageFile}
          />

          <DocumentTabBar
            theme={theme}
            lang={lang}
            tabs={tabState.tabs}
            activeTabId={tabState.activeTabId}
            onSelectTab={handleSelectTab}
            onNewTab={handleNewDoc}
            onCloseTab={handleRequestCloseTab}
          />

          {/* Legacy .hwp notice banner */}
          {doc.sourceFormat === 'hwp' && (
            <div
              className={`no-print px-4 py-2 text-xs flex items-center gap-2 border-b shrink-0 ${
                isLight
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-amber-500/15 border-amber-500/30 text-amber-200'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
              <span>{t.hwpNoticeBanner}</span>
            </div>
          )}

          {/* Workspace body */}
          <div className="flex-1 flex overflow-hidden">
            <DocumentCanvas
              ref={canvasRef}
              theme={theme}
              lang={lang}
              doc={doc}
              docRevision={docRevision}
              zoom={isPhoneFrame ? 0.45 : zoom}
              onContentChange={(updated) => {
                setTabState((prev) => ({
                  ...prev,
                  tabs: prev.tabs.map((tab) =>
                    tab.id === prev.activeTabId
                      ? { ...tab, doc: updated, isDirty: true }
                      : tab
                  ),
                }));
              }}
              onDropFile={handleOpenFile}
            />

            {showInspector && !isPhoneFrame && (
              <InspectorPanel
                theme={theme}
                lang={lang}
                doc={doc}
                onTitleChange={(title) => {
                  setTabState((prev) => ({
                    ...prev,
                    tabs: prev.tabs.map((tab) =>
                      tab.id === prev.activeTabId
                        ? { ...tab, doc: { ...tab.doc, title }, isDirty: true }
                        : tab
                    ),
                  }));
                }}
                onLoadSample={handleLoadSample}
              />
            )}
          </div>

          {/* Bottom status bar */}
          <footer
            className={`no-print h-8 px-4 border-t flex items-center justify-between text-[11px] shrink-0 select-none ${
              isLight
                ? 'bg-white border-slate-200 text-slate-600'
                : 'border-white/10 bg-[#090A10]/90 text-gray-400'
            }`}
          >
            <div className="flex items-center gap-3 truncate">
              <span className="font-semibold">{doc.title}</span>
              <span className="opacity-50">|</span>
              <span className="font-mono uppercase">{doc.sourceFormat}</span>
              {activeTab.isDirty && (
                <span className="text-[10px] font-bold text-pink-500">●</span>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span>
                {t.statChars}: <strong>{stats.chars}</strong>
              </span>
              <span>
                {t.statParagraphs}: <strong>{stats.paragraphs}</strong>
              </span>
              <span>
                {t.statTables}: <strong>{stats.tables}</strong>
              </span>
            </div>
          </footer>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-12 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/95 text-white text-xs font-medium shadow-xl border border-white/15">
          {toast}
        </div>
      )}

      {/* Modals */}
      <UnsavedChangesModal
        theme={theme}
        lang={lang}
        isOpen={Boolean(pendingCloseTab)}
        docTitle={pendingCloseTab?.doc.title || pendingCloseTab?.doc.sourceFileName || t.untitledDoc}
        onSaveAndClose={handleSaveAndClosePendingTab}
        onDiscard={() => {
          if (pendingCloseTab) {
            const closingId = pendingCloseTab.id;
            setPendingCloseTabId(null);
            forceCloseTab(closingId);
          }
        }}
        onCancel={() => setPendingCloseTabId(null)}
      />

      <TermsModal
        theme={theme}
        isOpen={termsOpen}
        isFirstLaunch={isFirstLaunch}
        onAgree={() => {
          localStorage.setItem('dotori_terms_agreed', 'true');
          setIsFirstLaunch(false);
          setTermsOpen(false);
        }}
        onClose={() => setTermsOpen(false)}
        lang={lang}
      />

      <AboutModal
        theme={theme}
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
        lang={lang}
        onOpenTerms={() => {
          setIsFirstLaunch(false);
          setTermsOpen(true);
        }}
      />
    </div>
  );
}

export default App;

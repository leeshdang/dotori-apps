import React, { useState, useEffect, useRef } from 'react';
import { 
  PackagePlus, FolderOpen, FolderArchive, CheckCircle2, 
  Settings as SettingsIcon, HelpCircle, HardDriveDownload, 
  Sparkles, Layers, ShieldCheck, FileArchive
} from 'lucide-react';
import { 
  Language, ArchiveInfo, ArchiveItem, CompressOptions, 
  ExtractOptions, CliActionData 
} from './types';
import { translations } from './i18n/translations';
import { Header } from './components/Header';
import { HamburgerMenu } from './components/HamburgerMenu';
import { TermsModal } from './components/TermsModal';
import { AboutModal } from './components/AboutModal';
import { SettingsModal } from './components/SettingsModal';
import { CompressModal } from './components/CompressModal';
import { ExtractModal } from './components/ExtractModal';
import { ProgressModal } from './components/ProgressModal';
import { ArchiveViewer } from './components/ArchiveViewer';

export const App: React.FC = () => {

  const [theme, setTheme] = useState<'dotori' | 'fresh-white'>(() => {
    return localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
  });

  const handleSelectTheme = (nextTheme: 'dotori' | 'fresh-white') => {
    setTheme(nextTheme);
    try {
      localStorage.setItem('dotori_theme_user', nextTheme);
      localStorage.setItem('dotori_theme', nextTheme);
    } catch {}
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('theme-fresh-white', theme === 'fresh-white');
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  const isLight = theme === 'fresh-white';

  // Language & Persistence
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('dotori_lang') as Language) || 'ko';
  });

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  const t = translations[lang];

  // First Launch & Terms
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean>(() => {
    return localStorage.getItem('dotori_terms_agreed') !== 'true';
  });
  const [isTermsOpen, setIsTermsOpen] = useState<boolean>(isFirstLaunch);

  const handleAgreeTerms = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    setIsFirstLaunch(false);
    setIsTermsOpen(false);
  };

  // Smartphone Frame simulation (Dotori signature)
  const [isPhoneFrame, setIsPhoneFrame] = useState<boolean>(false);

  // Modals
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isCompressOpen, setIsCompressOpen] = useState<boolean>(false);
  const isCompressOpenRef = useRef<boolean>(false);
  useEffect(() => {
    isCompressOpenRef.current = isCompressOpen;
  }, [isCompressOpen]);
  const [isExtractOpen, setIsExtractOpen] = useState<boolean>(false);
  const [extractTargetPath, setExtractTargetPath] = useState<string>('');
  const [isProgressOpen, setIsProgressOpen] = useState<boolean>(false);

  // Settings state
  const [defaultFormat, setDefaultFormat] = useState<string>('zip');
  const [defaultLevel, setDefaultLevel] = useState<number>(5);
  const [cpuThreads, setCpuThreads] = useState<number>(0);

  // Archive & Viewer state
  const [currentArchive, setCurrentArchive] = useState<ArchiveInfo | null>(null);
  const [archiveItems, setArchiveItems] = useState<ArchiveItem[]>([]);
  const [compressFiles, setCompressFiles] = useState<string[]>([]);
  const [status, setStatus] = useState<'ready' | 'busy' | 'done' | 'failed'>('ready');

  // Progress state
  const [progressType, setProgressType] = useState<'compress' | 'extract'>('compress');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [progressRaw, setProgressRaw] = useState<string>('');
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [resultPath, setResultPath] = useState<string>('');
  const progressAutoCloseTimerRef = useRef<number | null>(null);

  // Drag & drop highlight
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);

  // Subscribe to progress events & CLI action
  useEffect(() => {
    if (!window.electronAPI) return;

    let unsubsProgress: (() => void) | undefined;
    let unsubsCli: (() => void) | undefined;

    if (typeof window.electronAPI.onProgress === 'function') {
      try {
        unsubsProgress = window.electronAPI.onProgress((data) => {
          setProgressPercent(data.percent);
          setProgressRaw(data.raw);
        });
      } catch (err) {
        console.warn('onProgress error:', err);
      }
    }

    if (typeof window.electronAPI.onCliAction === 'function') {
      try {
        unsubsCli = window.electronAPI.onCliAction((data: CliActionData) => {
          handleCliAction(data);
        });
      } catch (err) {
        console.warn('onCliAction error:', err);
      }
    }

    return () => {
      if (typeof unsubsProgress === 'function') unsubsProgress();
      if (typeof unsubsCli === 'function') unsubsCli();
    };
  }, []);

  // Handle Explorer Context Menu / CLI actions
  const isArchiveFilePath = (filePath: string) => {
    const lower = filePath.toLowerCase();
    return /\.(zip|7z|rar|tar|gz|tgz|bz2|tbz2|xz|txz|iso|cab|wim|alz|egg|z|001)$/.test(lower);
  };

  const handleCliAction = async (data: CliActionData) => {
    if (!data.targets || data.targets.length === 0) return;
    const cleanTargets = data.targets.filter(t => t && typeof t === 'string' && !t.startsWith('-'));
    if (cleanTargets.length === 0) return;

    if ((data.mode === 'compress' || data.mode === 'quick-zip') && cleanTargets.length === 1 && isArchiveFilePath(cleanTargets[0])) {
      await loadArchive(cleanTargets[0]);
      setIsExtractOpen(true);
      return;
    }

    if (data.mode === 'compress' || data.mode === 'quick-zip') {
      const first = cleanTargets[0];
      const lastSlash = Math.max(first.lastIndexOf('\\'), first.lastIndexOf('/'));
      const dir = lastSlash > 0 ? first.substring(0, lastSlash) : (first.includes(':') ? first.substring(0, 3) : 'C:\\');
      let baseName = lastSlash >= 0 ? first.substring(lastSlash + 1) : first;
      baseName = baseName.replace(/\.[^/.]+$/, '');
      if (!baseName || baseName.startsWith('-')) baseName = 'Archive';
      const targetZip = `${dir}\\${baseName}.zip`;

      handleStartCompress(
        {
          targetPath: targetZip,
          sourcePaths: cleanTargets,
          format: (defaultFormat as any) || 'zip',
          compressionLevel: defaultLevel ?? 5,
          splitSize: 'none',
          cpuThreads: cpuThreads ?? 0,
          autoRename: true,
        } as any,
        true
      );
    } else if (data.mode === 'compress-dialog') {
      setCompressFiles((prev) =>
        isCompressOpenRef.current
          ? Array.from(new Set([...prev, ...cleanTargets]))
          : cleanTargets
      );
      setIsCompressOpen(true);
    } else if (data.mode === 'open') {
      await loadArchive(cleanTargets[0]);
    } else if (data.mode === 'extract') {
      setExtractTargetPath(cleanTargets[0]);
      await loadArchive(cleanTargets[0]);
      setIsExtractOpen(true);
    } else if (data.mode === 'extract-here') {
      const archivePath = cleanTargets[0];
      const lastSlash = Math.max(archivePath.lastIndexOf('\\'), archivePath.lastIndexOf('/'));
      const outputDir = lastSlash > 0 ? archivePath.substring(0, lastSlash) : 'C:\\';
      handleStartExtract(
        {
          archivePath,
          outputDir,
        },
        true
      );
    } else if (data.mode === 'extract-to-folder') {
      const archivePath = cleanTargets[0];
      const lastSlash = Math.max(archivePath.lastIndexOf('\\'), archivePath.lastIndexOf('/'));
      const dir = lastSlash > 0 ? archivePath.substring(0, lastSlash) : 'C:\\';
      let baseName = lastSlash >= 0 ? archivePath.substring(lastSlash + 1) : 'Extracted';
      baseName = baseName.replace(/\.[^/.]+$/, '');
      const outputDir = `${dir}\\${baseName}`;
      handleStartExtract(
        {
          archivePath,
          outputDir,
          autoRenameDir: true,
        } as any,
        true
      );
    }
  };

  // Load and inspect archive
  const loadArchive = async (archivePath: string, password?: string) => {
    if (!window.electronAPI) return;
    setStatus('busy');
    try {
      const data = await window.electronAPI.listArchive(archivePath, password);
      setCurrentArchive(data.info);
      setArchiveItems(data.items);
      setStatus('ready');
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (/wrong password|encrypted|password|암호/i.test(msg)) {
        const inputPw = window.prompt('암호가 설정된 압축 파일입니다. 비밀번호를 입력하세요:');
        if (inputPw !== null && inputPw !== '') {
          await loadArchive(archivePath, inputPw);
          return;
        }
      }
      alert(msg || '아카이브를 열 수 없습니다.');
      setStatus('failed');
    }
  };

  // User click [압축 열기]
  const handleOpenArchiveDialog = async () => {
    if (!window.electronAPI) return;
    const paths = await window.electronAPI.openFiles();
    if (paths && paths.length > 0) {
      const path = paths[0];
      const ext = path.split('.').pop()?.toLowerCase();
      const archiveExts = ['zip', '7z', 'rar', 'tar', 'gz', 'tgz', 'bz2', 'tbz2', 'xz', 'iso', 'cab', 'wim', 'alz', 'egg', '001'];
      if (archiveExts.includes(ext || '')) {
        await loadArchive(path);
      } else {
        setCompressFiles(paths);
        setIsCompressOpen(true);
      }
    }
  };

  // Start Compress
  const handleStartCompress = async (options: CompressOptions, autoClose = false) => {
    if (!window.electronAPI) return;
    if (progressAutoCloseTimerRef.current) {
      window.clearTimeout(progressAutoCloseTimerRef.current);
      progressAutoCloseTimerRef.current = null;
    }
    setIsCompressOpen(false);
    setProgressType('compress');
    setProgressPercent(0);
    setProgressRaw('멀티스레드 압축 시작 중...');
    setIsCompleted(false);
    setIsError(false);
    setErrorMessage('');
    setResultPath(options.targetPath);
    setIsProgressOpen(true);
    setStatus('busy');

    try {
      const res = await window.electronAPI.compress(options);
      if (res?.success) {
        setProgressPercent(100);
        setProgressRaw('완료');
        setIsCompleted(true);
        setStatus('done');
        // If created archive, load it
        if (res.targetPath) {
          loadArchive(res.targetPath);
        }
        if (autoClose) {
          progressAutoCloseTimerRef.current = window.setTimeout(() => {
            setIsProgressOpen(false);
            progressAutoCloseTimerRef.current = null;
          }, 500);
        }
      } else {
        setIsError(true);
        setErrorMessage((res as any)?.error || '압축 결과를 확인할 수 없습니다.');
        setStatus('failed');
      }
    } catch (err: any) {
      setIsError(true);
      setErrorMessage(err.message || '압축 중 오류 발생');
      setStatus('failed');
    }
  };

  // Start Extract
  const handleStartExtract = async (options: ExtractOptions, autoClose = false) => {
    if (!window.electronAPI) return;
    if (progressAutoCloseTimerRef.current) {
      window.clearTimeout(progressAutoCloseTimerRef.current);
      progressAutoCloseTimerRef.current = null;
    }
    setIsExtractOpen(false);
    setProgressType('extract');
    setProgressPercent(0);
    setProgressRaw('초고속 압축 해제 시작 중...');
    setIsCompleted(false);
    setIsError(false);
    setErrorMessage('');
    setResultPath(options.outputDir);
    setIsProgressOpen(true);
    setStatus('busy');

    try {
      const res = await window.electronAPI.extract(options);
      if (res?.success) {
        setProgressPercent(100);
        setProgressRaw('완료');
        setIsCompleted(true);
        setStatus('done');
        if (autoClose) {
          progressAutoCloseTimerRef.current = window.setTimeout(() => {
            setIsProgressOpen(false);
            progressAutoCloseTimerRef.current = null;
          }, 500);
        }
      } else {
        setIsError(true);
        setErrorMessage((res as any)?.error || '압축 풀기 결과를 확인할 수 없습니다.');
        setStatus('failed');
      }
    } catch (err: any) {
      setIsError(true);
      setErrorMessage(err.message || '압축 풀기 중 오류 발생');
      setStatus('failed');
    }
  };

  // Test integrity
  const handleTestArchive = async (password?: string) => {
    if (!window.electronAPI || !currentArchive) return;
    try {
      setStatus('busy');
      await window.electronAPI.testArchive(currentArchive.path, password);
      alert(t.testSuccess);
      setStatus('ready');
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (!password && /wrong password|encrypted|password|암호/i.test(msg)) {
        const inputPw = window.prompt('암호가 설정된 파일입니다. 무결성 검사를 위해 비밀번호를 입력하세요:');
        if (inputPw !== null && inputPw !== '') {
          await handleTestArchive(inputPw);
          return;
        }
      }
      alert(`${t.testFail}\n\n${msg}`);
      setStatus('failed');
    }
  };

  // Preview file inside archive
  const handlePreviewItem = async (itemPath: string) => {
    if (!window.electronAPI || !currentArchive) return;
    try {
      await window.electronAPI.previewFile({
        archivePath: currentArchive.path,
        itemPath,
      });
    } catch (err: any) {
      alert(err.message || '파일을 미리 볼 수 없습니다.');
    }
  };

  // Cancel operation
  const handleCancelOperation = async () => {
    if (window.electronAPI) {
      await window.electronAPI.cancelOperation();
      setIsError(true);
      setErrorMessage('사용자에 의해 작업이 취소되었습니다.');
      setStatus('ready');
    }
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const files = Array.from(e.dataTransfer.files).map((f) => (f as any).path || f.name);
    if (files.length === 0) return;

    const first = files[0];
    const ext = first.split('.').pop()?.toLowerCase();
    const archiveExts = ['zip', '7z', 'rar', 'tar', 'gz', 'tgz', 'bz2', 'tbz2', 'xz', 'iso', 'cab', 'wim', 'alz', 'egg', '001'];

    if (files.length === 1 && archiveExts.includes(ext || '')) {
      await loadArchive(first);
    } else {
      setCompressFiles(files);
      setIsCompressOpen(true);
    }
  };

  return (
    <div 
      className={`w-screen h-screen flex flex-col overflow-hidden relative select-none transition-colors duration-150 ${
        isLight
          ? 'bg-[#F8FAFC] text-slate-900'
          : 'bg-[#090A10] text-gray-100 bg-mesh-glow'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag & Drop Visual Overlay */}
      {isDraggingOver && (
        <div className="absolute inset-0 z-50 bg-indigo-950/80 backdrop-blur-md flex flex-col items-center justify-center border-4 border-dashed border-pink-500 animate-in fade-in duration-150">
          <FileArchive className="w-20 h-20 text-pink-400 mb-4 animate-bounce" />
          <h2 className="text-2xl font-bold text-white mb-2">{t.dropFilesHere}</h2>
          <p className="text-sm text-indigo-200">압축 파일이면 즉시 열고, 일반 파일이면 압축 생성을 시작합니다.</p>
        </div>
      )}

      {/* Main Container: Full Width or Smartphone Bezel Frame */}
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
        isPhoneFrame 
          ? 'max-w-[440px] max-h-[880px] my-auto mx-auto rounded-[48px] border-[10px] border-[#222436] shadow-2xl relative ring-1 ring-white/20' 
          : 'w-full h-full'
      }`}>
        {/* Phone Notch/Island Simulation */}
        {isPhoneFrame && (
          <div className="h-6 bg-[#222436] w-full flex items-center justify-center shrink-0">
            <div className="w-24 h-3.5 bg-black rounded-full" />
          </div>
        )}

        {/* Master Header */}
        <Header
          theme={theme}
          lang={lang}
          onLanguageChange={handleLanguageChange}
          onToggleMenu={() => setIsMenuOpen(!isMenuOpen)}
          isPhoneFrame={isPhoneFrame}
          onTogglePhoneFrame={() => setIsPhoneFrame(!isPhoneFrame)}
          status={status}
          onOpenCompress={() => {
            setCompressFiles([]);
            setIsCompressOpen(true);
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* 7-Item Mandatory Hamburger Menu */}
        <HamburgerMenu
          theme={theme}
          onSelectTheme={handleSelectTheme}
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          lang={lang}
          onOpenTerms={() => setIsTermsOpen(true)}
          onOpenAbout={() => setIsAboutOpen(true)}
        />

        {/* ALZip-Style Primary Action Toolbar */}
        <div className={`h-14 px-4 flex items-center gap-2 border-b shrink-0 transition-colors duration-150 ${
          isLight
            ? 'bg-white border-slate-200 shadow-xs'
            : 'border-white/10 bg-[#12131D]/80 backdrop-blur-md'
        }`}>
          <button
            onClick={() => {
              setCompressFiles([]);
              setIsCompressOpen(true);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-200 hover:text-white'
            }`}
          >
            <PackagePlus className="w-4 h-4 text-pink-500" />
            <span>{t.newArchive}</span>
          </button>

          <button
            onClick={handleOpenArchiveDialog}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-200 hover:text-white'
            }`}
          >
            <FolderOpen className="w-4 h-4 text-indigo-500" />
            <span>{t.openArchive}</span>
          </button>

          <button
            onClick={() => {
              if (currentArchive) {
                setIsExtractOpen(true);
              } else {
                handleOpenArchiveDialog();
              }
            }}
            disabled={!currentArchive}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              currentArchive
                ? isLight
                  ? 'bg-gradient-to-r from-pink-500/15 to-indigo-500/15 border-pink-500/40 text-indigo-900 font-bold hover:bg-pink-500/20'
                  : 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 border-pink-500/30 text-white hover:border-pink-500/50'
                : isLight
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-white/5 border-white/5 text-gray-500 cursor-not-allowed'
            }`}
          >
            <HardDriveDownload className={`w-4 h-4 ${currentArchive ? (isLight ? 'text-indigo-600' : 'text-sky-400') : 'text-slate-400'}`} />
            <span>{t.extractArchive}</span>
          </button>

          <div className={`h-5 w-px mx-1 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />

          <button
            onClick={() => handleTestArchive()}
            disabled={!currentArchive}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
              currentArchive
                ? isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
                : isLight
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-white/5 border-white/5 text-gray-600 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden sm:inline">{t.testArchive}</span>
          </button>

          {currentArchive && (
            <button
              onClick={() => {
                if (window.electronAPI && currentArchive) {
                  window.electronAPI.openFolderInExplorer(currentArchive.path);
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition cursor-pointer hidden md:flex ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
              }`}
            >
              <FolderArchive className="w-3.5 h-3.5 text-indigo-500" />
              <span>탐색기 위치</span>
            </button>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-400 hover:text-white'
              }`}
              title={t.settings}
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Area: Archive Viewer or Initial Hero Welcome */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {currentArchive ? (
            <ArchiveViewer
              theme={theme}
              archiveInfo={currentArchive}
              items={archiveItems}
              lang={lang}
              onExtractCurrent={() => setIsExtractOpen(true)}
              onPreviewItem={handlePreviewItem}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <div className="relative p-2 rounded-3xl bg-gradient-to-br from-pink-500/20 via-indigo-500/20 to-sky-500/20 border border-white/15 shadow-2xl mb-6">
                <div className={`w-24 h-24 rounded-2xl flex items-center justify-center ${
                  isLight ? 'bg-white' : 'bg-[#12131D]'
                }`}>
                  <img
                    src="./icon.png"
                    alt="Dotori Zip"
                    className="w-16 h-16 object-contain drop-shadow-xl"
                  />
                </div>
              </div>

              <h2 className={`text-2xl sm:text-3xl font-extrabold mb-2 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}>
                도토리집 (Dotori Zip)
              </h2>
              <p className={`text-xs sm:text-sm max-w-md leading-relaxed mb-8 ${
                isLight ? 'text-slate-500' : 'text-gray-400'
              }`}>
                {t.dragDropPrompt}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => {
                    setCompressFiles([]);
                    setIsCompressOpen(true);
                  }}
                  className="glow-btn flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                >
                  <PackagePlus className="w-4 h-4" />
                  <span>{t.newArchive}</span>
                </button>

                <button
                  onClick={handleOpenArchiveDialog}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl border text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                  }`}
                >
                  <FolderOpen className="w-4 h-4 text-indigo-500" />
                  <span>{t.openArchive}</span>
                </button>
              </div>

              {/* Supported formats badge bar */}
              <div className={`mt-12 flex flex-wrap items-center justify-center gap-1.5 max-w-xl text-[10px] ${
                isLight ? 'text-slate-400' : 'text-gray-500'
              }`}>
                {['ZIP', '7Z', 'RAR', 'TAR', 'GZ', 'BZ2', 'XZ', 'ISO', 'CAB', 'WIM', 'ALZ', 'EGG', '분할압축 지원'].map((fmt) => (
                  <span key={fmt} className={`px-2 py-0.5 rounded-md font-mono border ${
                    isLight
                      ? 'bg-slate-100 border-slate-200 text-slate-600'
                      : 'bg-white/5 border-white/5'
                  }`}>
                    {fmt}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      {/* 1. Terms & Copyright Modal */}
      <TermsModal
        theme={theme}
        isOpen={isTermsOpen}
        isFirstLaunch={isFirstLaunch}
        onAgree={handleAgreeTerms}
        onClose={() => setIsTermsOpen(false)}
        lang={lang}
      />

      {/* 2. About Modal */}
      <AboutModal
        theme={theme}
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        lang={lang}
        onOpenTerms={() => setIsTermsOpen(true)}
      />

      {/* 3. Settings Modal */}
      <SettingsModal
        theme={theme}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        lang={lang}
        defaultFormat={defaultFormat}
        setDefaultFormat={setDefaultFormat}
        defaultLevel={defaultLevel}
        setDefaultLevel={setDefaultLevel}
        cpuThreads={cpuThreads}
        setCpuThreads={setCpuThreads}
      />

      {/* 4. Compress Modal */}
      <CompressModal
        theme={theme}
        isOpen={isCompressOpen}
        onClose={() => {
          setIsCompressOpen(false);
          setCompressFiles([]);
        }}
        lang={lang}
        initialFiles={compressFiles}
        defaultFormat={defaultFormat}
        defaultLevel={defaultLevel}
        cpuThreads={cpuThreads}
        onStartCompress={handleStartCompress}
      />

      {/* 5. Extract Modal */}
      <ExtractModal
        theme={theme}
        isOpen={isExtractOpen}
        onClose={() => setIsExtractOpen(false)}
        lang={lang}
        archivePath={currentArchive?.path || extractTargetPath}
        onStartExtract={handleStartExtract}
      />

      {/* 6. Realtime Progress Modal */}
      <ProgressModal
        theme={theme}
        isOpen={isProgressOpen}
        type={progressType}
        percent={progressPercent}
        rawStatus={progressRaw}
        isCompleted={isCompleted}
        isError={isError}
        errorMessage={errorMessage}
        resultPath={resultPath}
        onCancel={handleCancelOperation}
        onClose={() => setIsProgressOpen(false)}
        lang={lang}
      />
    </div>
  );
};

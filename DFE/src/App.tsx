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
  Folder,
  Copy,
  Edit3,
  PieChart,
  Star,
  Columns2
} from 'lucide-react';
import { Language, translations } from './i18n/translations';
import { FileItem, Bookmark, FavoriteFile } from './types';
import { fsService } from './services/fsService';
import { Header } from './components/Header';
import { HamburgerMenu } from './components/HamburgerMenu';
import { TermsModal } from './components/TermsModal';
import { AboutModal } from './components/AboutModal';
import { Sidebar } from './components/Sidebar';
import { ExplorerView } from './components/ExplorerView';
import { PreviewPanel } from './components/PreviewPanel';
import { DuplicateFinder } from './components/DuplicateFinder';
import { BatchRenamer } from './components/BatchRenamer';
import { DiskUsageAnalyzer } from './components/DiskUsageAnalyzer';
import { FavoritesView } from './components/FavoritesView';

export function App() {

  const [theme, setTheme] = useState<'dotori' | 'fresh-white'>(() => {
    return (localStorage.getItem('dotori_theme') as 'dotori' | 'fresh-white') || 'dotori';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('theme-fresh-white', theme === 'fresh-white');
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  // 1. Language State
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('dotori_lang') as Language) || 'ko';
  });

  const handleSelectLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  const t = translations[lang] || translations.ko;

  // 2. Terms State (Mandatory first-launch popup)
  const [termsAgreed, setTermsAgreed] = useState<boolean>(() => {
    return localStorage.getItem('dotori_terms_agreed') === 'true';
  });
  const [showTermsModal, setShowTermsModal] = useState<boolean>(!termsAgreed);
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean>(!termsAgreed);

  const handleAgreeTerms = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    setTermsAgreed(true);
    setShowTermsModal(false);
    setIsFirstLaunch(false);
  };

  // 3. Modals & Menu
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // 4. Smartphone simulation mode
  const [isSmartphoneView, setIsSmartphoneView] = useState(false);

  // 5. Navigation & Tabs
  type Tab = 'explorer' | 'duplicates' | 'rename' | 'disk' | 'favorites';
  const [activeTab, setActiveTab] = useState<Tab>('explorer');

  // 6. Explorer State & History
  const [currentPath, setCurrentPath] = useState<string>('D:\\DFE');
  const [history, setHistory] = useState<string[]>(['D:\\DFE']);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [drives, setDrives] = useState<string[]>(['C:\\', 'D:\\']);
  const [items, setItems] = useState<FileItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [batchRenameFiles, setBatchRenameFiles] = useState<FileItem[]>([]);

  // 7. Bookmarks & Favorites & Recent Paths
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    try {
      const stored = localStorage.getItem('dotori_bookmarks');
      return stored ? JSON.parse(stored) : [
        { id: 'dfe-root', name: 'DFE 프로젝트', path: 'D:\\DFE' }
      ];
    } catch {
      return [];
    }
  });

  const [favoriteFiles, setFavoriteFiles] = useState<FavoriteFile[]>(() => {
    try {
      const stored = localStorage.getItem('dotori_favorites');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [recentPaths, setRecentPaths] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('dotori_recent_paths');
      return stored ? JSON.parse(stored) : ['D:\\DFE'];
    } catch {
      return ['D:\\DFE'];
    }
  });

  // Load drives on mount
  useEffect(() => {
    fsService.getDrives().then(d => {
      if (d && d.length > 0) {
        setDrives(d);
        // If currentPath is invalid, set to first drive
        if (!currentPath) {
          navigateTo(d[0]);
        }
      }
    });
  }, []);

  // Load current directory items
  const loadDirectory = async (targetDir: string) => {
    try {
      const res = await fsService.listDir(targetDir);
      setItems(res.items || []);

      // Update recent paths
      setRecentPaths(prev => {
        const next = [targetDir, ...prev.filter(p => p.toLowerCase() !== targetDir.toLowerCase())].slice(0, 10);
        localStorage.setItem('dotori_recent_paths', JSON.stringify(next));
        return next;
      });
    } catch (e) {
      setItems([]);
    }
  };

  useEffect(() => {
    loadDirectory(currentPath);
  }, [currentPath]);

  // Navigate to path with history tracking
  const navigateTo = (newPath: string) => {
    if (newPath === currentPath) return;
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(newPath);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setCurrentPath(newPath);
    setSelectedFile(null);
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setCurrentPath(prev);
      setSelectedFile(null);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setCurrentPath(next);
      setSelectedFile(null);
    }
  };

  // Bookmarks management
  const handleAddBookmark = (pathToAdd: string) => {
    const name = pathToAdd.split('\\').filter(Boolean).pop() || pathToAdd;
    const newBm: Bookmark = {
      id: `bm-${Date.now()}`,
      name,
      path: pathToAdd
    };
    const next = [...bookmarks, newBm];
    setBookmarks(next);
    localStorage.setItem('dotori_bookmarks', JSON.stringify(next));
  };

  const handleRemoveBookmark = (id: string) => {
    const next = bookmarks.filter(b => b.id !== id);
    setBookmarks(next);
    localStorage.setItem('dotori_bookmarks', JSON.stringify(next));
  };

  // Favorites management
  const handleToggleFavorite = (file: FileItem) => {
    const exists = favoriteFiles.some(f => f.path.toLowerCase() === file.path.toLowerCase());
    let next: FavoriteFile[];
    if (exists) {
      next = favoriteFiles.filter(f => f.path.toLowerCase() !== file.path.toLowerCase());
    } else {
      next = [
        ...favoriteFiles,
        {
          id: `fav-${Date.now()}`,
          name: file.name,
          path: file.path,
          ext: file.ext,
          size: file.size,
          addedAt: new Date().toISOString()
        }
      ];
    }
    setFavoriteFiles(next);
    localStorage.setItem('dotori_favorites', JSON.stringify(next));
  };

  const handleRemoveFavoriteFile = (id: string) => {
    const next = favoriteFiles.filter(f => f.id !== id);
    setFavoriteFiles(next);
    localStorage.setItem('dotori_favorites', JSON.stringify(next));
  };

  // Open Batch Renamer with selected files
  const handleOpenBatchRenameWithFiles = (files: FileItem[]) => {
    setBatchRenameFiles(files);
    setActiveTab('rename');
  };

  // Tab definitions
  const tabs = [
    { id: 'explorer' as Tab, label: t.tabExplorer, icon: Folder },
    { id: 'duplicates' as Tab, label: t.tabDuplicates, icon: Copy },
    { id: 'rename' as Tab, label: t.tabBatchRename, icon: Edit3 },
    { id: 'disk' as Tab, label: t.tabDiskUsage, icon: PieChart },
    { id: 'favorites' as Tab, label: t.tabFavorites, icon: Star },
  ];

  const appContent = (
    <div className="flex flex-col h-full bg-[#0A0A0F] text-slate-100 overflow-hidden relative">
      {/* 1. Header */}
      <Header
        onToggleMenu={() => setIsMenuOpen(!isMenuOpen)}
        isSmartphoneView={isSmartphoneView}
        onToggleSmartphoneView={() => setIsSmartphoneView(!isSmartphoneView)}
        currentLang={lang}
        onSelectLang={handleSelectLang}
        t={t}
      />

      {/* Hamburger Menu Dropdown */}
      <HamburgerMenu
        theme={theme}
        onSelectTheme={setTheme}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onOpenTerms={() => setShowTermsModal(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        t={t}
      />

      {/* Top Feature Navigation Tabs */}
      <nav className="h-11 px-4 bg-[#0E0F18]/90 border-b border-white/10 flex items-center gap-1.5 shrink-0 overflow-x-auto select-none">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`h-8 px-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold transition shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/35 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-pink-400' : 'text-gray-400'}`} />
              <span>{tab.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500 shadow-sm shadow-pink-500/50" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Workspace Body */}
      <main className="flex-1 flex overflow-hidden relative">
        {activeTab === 'explorer' && (
          <>
            {/* Left Sidebar */}
            <Sidebar
              drives={drives}
              currentPath={currentPath}
              onNavigate={navigateTo}
              bookmarks={bookmarks}
              onAddBookmark={handleAddBookmark}
              onRemoveBookmark={handleRemoveBookmark}
              favoriteFiles={favoriteFiles}
              onSelectFavoriteFile={(fav) => {
                const dir = fav.path.substring(0, fav.path.lastIndexOf('\\'));
                navigateTo(dir);
              }}
              recentPaths={recentPaths}
              t={t}
            />

            {/* Center File Explorer List/Grid */}
            <ExplorerView
              currentPath={currentPath}
              items={items}
              selectedItem={selectedFile}
              onSelectItem={setSelectedFile}
              onNavigate={navigateTo}
              onBack={handleBack}
              onForward={handleForward}
              canBack={historyIndex > 0}
              canForward={historyIndex < history.length - 1}
              onRefresh={() => loadDirectory(currentPath)}
              favoriteFiles={favoriteFiles}
              onToggleFavorite={handleToggleFavorite}
              onOpenBatchRenameWithFiles={handleOpenBatchRenameWithFiles}
              t={t}
            />

            {/* Right Preview Panel (선택 즉시 실시간 표시) */}
            <PreviewPanel
              selectedFile={selectedFile}
              onClose={() => setSelectedFile(null)}
              onFileDeleted={() => loadDirectory(currentPath)}
              t={t}
            />
          </>
        )}

        {activeTab === 'duplicates' && (
          <DuplicateFinder
            currentPath={currentPath}
            onNavigateToFolder={(p) => {
              navigateTo(p);
              setActiveTab('explorer');
            }}
            t={t}
          />
        )}

        {activeTab === 'rename' && (
          <BatchRenamer
            files={batchRenameFiles.length > 0 ? batchRenameFiles : items.filter(i => !i.isDirectory)}
            currentPath={currentPath}
            onRefreshExplorer={() => loadDirectory(currentPath)}
            t={t}
          />
        )}

        {activeTab === 'disk' && (
          <DiskUsageAnalyzer
            currentPath={currentPath}
            onNavigateToFolder={(p) => {
              navigateTo(p);
              setActiveTab('explorer');
            }}
            t={t}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            bookmarks={bookmarks}
            favoriteFiles={favoriteFiles}
            onNavigateToFolder={(p) => {
              navigateTo(p);
              setActiveTab('explorer');
            }}
            onRemoveBookmark={handleRemoveBookmark}
            onRemoveFavoriteFile={handleRemoveFavoriteFile}
            t={t}
          />
        )}
      </main>

      {/* Modals */}
      <TermsModal
        isOpen={showTermsModal}
        isFirstLaunch={isFirstLaunch}
        onClose={() => setShowTermsModal(false)}
        onAgree={handleAgreeTerms}
        t={t}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        onOpenTerms={() => setShowTermsModal(true)}
        t={t}
      />
    </div>
  );

  if (isSmartphoneView) {
    return (
      <div className="w-screen h-screen bg-[#050508] flex items-center justify-center p-4">
        <div className="smartphone-frame flex flex-col w-full">
          <div className="dynamic-island" />
          <div className="flex-1 overflow-hidden flex flex-col pt-6">
            {appContent}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden dotori-glow-bg">
      {appContent}
    </div>
  );
}

export default App;

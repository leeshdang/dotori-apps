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

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { HamburgerMenu } from './components/HamburgerMenu';
import { TermsModal } from './components/TermsModal';
import { AboutModal } from './components/AboutModal';
import { ClipList } from './components/ClipList';
import { ClipDetail } from './components/ClipDetail';
import { SnippetVault } from './components/SnippetVault';
import { DevToolsModal } from './components/DevToolsModal';
import { ManualAddModal } from './components/ManualAddModal';
import { Toast } from './components/Toast';
import { ClipItem, FilterCategory, Language, SnippetTemplate, SortOption } from './types';
import { translations } from './i18n/translations';
import { detectClipType } from './utils/detector';
import { hasSecret } from './utils/security';
import { DEFAULT_SNIPPETS } from './utils/defaultSnippets';
import versionData from './version.json';

// Initial sample clips for instant developer preview
const INITIAL_SAMPLE_CLIPS: ClipItem[] = [
  {
    id: 'sample-json-1',
    type: 'json',
    languageDetected: 'json',
    content: JSON.stringify(
      {
        appName: 'Dotori Clip Board',
        version: 'DCB-20261024_0022',
        developer: 'leeshdang@gmail.com',
        features: ['Realtime Clipboard Polling', 'Code Format Detector', 'One-Click Transforms', 'Snippet Vault'],
        activeUsers: 14200,
        isProductionReady: true
      },
      null,
      2
    ),
    timestamp: Date.now() - 1000 * 60 * 2,
    isPinned: true,
    tags: ['api', 'config', 'dotori'],
    note: 'DCB 메인 앱 설정 정보 및 기능 목록',
    charCount: 280,
    lineCount: 11,
    copyCount: 5
  },
  {
    id: 'sample-sql-1',
    type: 'sql',
    languageDetected: 'sql',
    content: `SELECT 
  u.id, 
  u.email, 
  COUNT(c.id) AS clip_count, 
  MAX(c.created_at) AS last_active
FROM users u
LEFT JOIN clipboard_items c ON u.id = c.user_id
WHERE u.status = 'ACTIVE'
GROUP BY u.id, u.email
HAVING COUNT(c.id) > 10
ORDER BY clip_count DESC
LIMIT 50;`,
    timestamp: Date.now() - 1000 * 60 * 8,
    isPinned: false,
    tags: ['sql', 'query', 'postgres'],
    note: '활성 사용자별 클립보드 집계 쿼리',
    charCount: 245,
    lineCount: 11,
    copyCount: 2
  },
  {
    id: 'sample-code-ts',
    type: 'code',
    languageDetected: 'typescript',
    content: `export async function fetchWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    await new Promise(resolve => setTimeout(resolve, delay));
    return fetchWithRetry(fn, retries - 1, delay * 2);
  }
}`,
    timestamp: Date.now() - 1000 * 60 * 20,
    isPinned: true,
    tags: ['typescript', 'async', 'retry'],
    note: '지수 백오프 기반 비동기 재시도 유틸 함수',
    charCount: 295,
    lineCount: 10,
    copyCount: 8
  },
  {
    id: 'sample-curl-1',
    type: 'shell',
    languageDetected: 'bash',
    content: `curl -X POST https://api.dotoritools.com/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer sk-dev-example-token' \\
  -d '{"client":"dcb-desktop","platform":"win32"}'`,
    timestamp: Date.now() - 1000 * 60 * 45,
    isPinned: false,
    tags: ['curl', 'api', 'auth'],
    note: 'Dotori API 인증 로그인 요청 cURL',
    charCount: 198,
    lineCount: 4,
    hasSecret: true,
    copyCount: 1
  },
  {
    id: 'sample-color-1',
    type: 'color',
    content: '#EC4899',
    timestamp: Date.now() - 1000 * 60 * 75,
    isPinned: false,
    tags: ['color', 'brand', 'pink'],
    note: '도토리 패밀리 룩 메인 핑크 테마 포인트 컬러',
    charCount: 7,
    lineCount: 1,
    copyCount: 3
  }
];

export const App: React.FC = () => {

  const [theme, setTheme] = useState<'dotori' | 'fresh-white'>(() => {
    return localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('theme-fresh-white', theme === 'fresh-white');
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  // Version
  const appVersion = typeof window !== 'undefined' && window.__APP_VERSION__ 
    ? window.__APP_VERSION__ 
    : (versionData?.version || 'DCB-20261024_0022');

  // Language State
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('dotori_lang') as Language) || 'ko';
  });

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  const t = translations[lang] || translations.ko;

  // View Mode: Wide Monitor View vs Smartphone View Simulation
  const [isSmartphoneView, setIsSmartphoneView] = useState<boolean>(() => {
    return localStorage.getItem('dotori_view_mode') === 'smartphone';
  });

  const handleToggleView = () => {
    setIsSmartphoneView((prev) => {
      const next = !prev;
      localStorage.setItem('dotori_view_mode', next ? 'smartphone' : 'wide');
      return next;
    });
  };

  // Terms Modal State (First-Launch Mandatory check)
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isFirstLaunch, setIsFirstLaunch] = useState(false);

  useEffect(() => {
    const agreed = localStorage.getItem('dotori_terms_agreed') === 'true';
    if (!agreed) {
      setIsTermsOpen(true);
      setIsFirstLaunch(true);
    }
  }, []);

  const handleAgreeTerms = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    setIsTermsOpen(false);
    setIsFirstLaunch(false);
  };

  // Modals
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);
  const [isManualAddOpen, setIsManualAddOpen] = useState(false);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 2500);
  }, []);

  // Monitoring State
  const [isMonitoring, setIsMonitoring] = useState(true);

  // Clips State
  const [clips, setClips] = useState<ClipItem[]>(() => {
    try {
      const saved = localStorage.getItem('dotori_clipboard_history');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_SAMPLE_CLIPS;
  });

  // Selected Clip for Detail View
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    return clips.length > 0 ? clips[0].id : null;
  });

  // Multi-Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [isRegexSearch, setIsRegexSearch] = useState(false);
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [sortOption, setSortOption] = useState<SortOption>('newest');

  // Snippets Vault State
  const [snippets, setSnippets] = useState<SnippetTemplate[]>(() => {
    try {
      const saved = localStorage.getItem('dotori_snippets_vault');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SNIPPETS;
  });

  // Save clips to persistent storage
  useEffect(() => {
    try {
      localStorage.setItem('dotori_clipboard_history', JSON.stringify(clips));
    } catch (e) {}

    if (typeof window.electronAPI?.saveHistory === 'function') {
      window.electronAPI.saveHistory(clips);
    }
  }, [clips]);

  // Save snippets to storage
  useEffect(() => {
    try {
      localStorage.setItem('dotori_snippets_vault', JSON.stringify(snippets));
    } catch (e) {}
  }, [snippets]);

  // Load from Electron IPC if available (guarded for DotoriHost WebView2)
  useEffect(() => {
    const api = window.electronAPI;
    if (typeof api?.getHistory === 'function') {
      api.getHistory().then((history) => {
        if (history && history.length > 0) {
          setClips(history);
          setSelectedId(history[0].id);
        }
      }).catch(() => {});
    }

    if (typeof api?.onClipboardChanged === 'function') {
      const removeListener = api.onClipboardChanged((newClip) => {
        setClips((prev) => {
          // Avoid duplicate top item
          if (prev.length > 0 && prev[0].content === newClip.content) {
            return prev;
          }
          const detected = detectClipType(newClip.content);
          const enriched: ClipItem = {
            ...newClip,
            type: detected.type,
            languageDetected: detected.language,
            hasSecret: hasSecret(newClip.content),
            copyCount: 0
          };
          return [enriched, ...prev.slice(0, 499)]; // Cap at 500 clips
        });
      });

      return () => {
        if (typeof removeListener === 'function') removeListener();
      };
    }
  }, []);

  // Web / WebView2 Fallback: Poll clipboard when window focused if monitoring is on
  useEffect(() => {
    if (typeof window.electronAPI?.onClipboardChanged === 'function') return; // Electron has native push

    let lastText = '';
    const interval = setInterval(async () => {
      if (!isMonitoring || !document.hasFocus()) return;
      try {
        let text = '';
        const native = (window as any).dotoriNative;
        if (typeof native?.readClipboardPayload === 'function') {
          const cur = await native.readClipboardPayload();
          if (cur?.type === 'text' && cur?.content) text = cur.content;
        } else if (navigator.clipboard && navigator.clipboard.readText) {
          text = await navigator.clipboard.readText();
        }
        if (text && text.trim() && text !== lastText) {
          lastText = text;
          setClips((prev) => {
            if (prev.length > 0 && prev[0].content === text) return prev;
            const detected = detectClipType(text);
            const newClip: ClipItem = {
              id: 'clip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
              type: detected.type,
              languageDetected: detected.language,
              content: text,
              timestamp: Date.now(),
              isPinned: false,
              tags: [],
              charCount: text.length,
              lineCount: text.split('\n').length,
              hasSecret: hasSecret(text),
              copyCount: 0
            };
            return [newClip, ...prev.slice(0, 499)];
          });
        }
      } catch (err) {
        // clipboard access denied or not permitted
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const handleToggleMonitoring = () => {
    setIsMonitoring((prev) => {
      const next = !prev;
      if (typeof window.electronAPI?.setMonitoring === 'function') {
        window.electronAPI.setMonitoring(next);
      }
      showToast(next ? t.engineActive : t.enginePaused);
      return next;
    });
  };

  // Quick Capture from OS clipboard
  const handleQuickCapture = async () => {
    try {
      const native = (window as any).dotoriNative;
      if (typeof native?.readClipboardPayload === 'function') {
        const cur = await native.readClipboardPayload();
        if (cur && cur.content) {
          const detected = detectClipType(cur.content);
          const newClip: ClipItem = {
            id: 'clip_' + Date.now(),
            type: cur.type === 'image' ? 'image' : detected.type,
            languageDetected: detected.language,
            content: cur.content,
            width: cur.width,
            height: cur.height,
            timestamp: Date.now(),
            isPinned: false,
            tags: [],
            charCount: cur.content.length,
            lineCount: cur.content.split('\n').length,
            hasSecret: hasSecret(cur.content),
            copyCount: 0
          };
          setClips((prev) => [newClip, ...prev]);
          setSelectedId(newClip.id);
          showToast(t.copiedToast);
          return;
        }
      }

      if (typeof window.electronAPI?.readCurrent === 'function') {
        const cur: any = await window.electronAPI.readCurrent();
        if (typeof cur === 'string' && cur.trim()) {
          const detected = detectClipType(cur);
          const newClip: ClipItem = {
            id: 'clip_' + Date.now(),
            type: detected.type,
            languageDetected: detected.language,
            content: cur,
            timestamp: Date.now(),
            isPinned: false,
            tags: [],
            charCount: cur.length,
            lineCount: cur.split('\n').length,
            hasSecret: hasSecret(cur),
            copyCount: 0
          };
          setClips((prev) => [newClip, ...prev]);
          setSelectedId(newClip.id);
          showToast(t.copiedToast);
          return;
        }
        if (cur && typeof cur === 'object' && cur.content) {
          const detected = detectClipType(cur.content);
          const newClip: ClipItem = {
            id: 'clip_' + Date.now(),
            type: cur.type === 'image' ? 'image' : detected.type,
            languageDetected: detected.language,
            content: cur.content,
            width: cur.width,
            height: cur.height,
            timestamp: Date.now(),
            isPinned: false,
            tags: [],
            charCount: cur.content.length,
            lineCount: cur.content.split('\n').length,
            hasSecret: hasSecret(cur.content),
            copyCount: 0
          };
          setClips((prev) => [newClip, ...prev]);
          setSelectedId(newClip.id);
          showToast(t.copiedToast);
          return;
        }
      }

      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          const detected = detectClipType(text);
          const newClip: ClipItem = {
            id: 'clip_' + Date.now(),
            type: detected.type,
            languageDetected: detected.language,
            content: text,
            timestamp: Date.now(),
            isPinned: false,
            tags: [],
            charCount: text.length,
            lineCount: text.split('\n').length,
            hasSecret: hasSecret(text),
            copyCount: 0
          };
          setClips((prev) => [newClip, ...prev]);
          setSelectedId(newClip.id);
          showToast(t.copiedToast);
          return;
        }
      }

      setIsManualAddOpen(true);
    } catch (e: any) {
      setIsManualAddOpen(true);
    }
  };

  // Copy clip content to OS clipboard
  const handleCopyText = (text: string) => {
    if (typeof window.electronAPI?.writeText === 'function') {
      window.electronAPI.writeText(text);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }

    // Increment copy count
    setClips((prev) =>
      prev.map((c) => (c.content === text ? { ...c, copyCount: (c.copyCount || 0) + 1 } : c))
    );

    showToast(t.copiedToast);
  };

  const handleCopyClip = (clip: ClipItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (clip.type === 'image') {
      if (typeof window.electronAPI?.writeImage === 'function') {
        window.electronAPI.writeImage(clip.content);
        showToast(t.copiedToast);
        return;
      }
      const native = (window as any).dotoriNative;
      if (typeof native?.writeClipboardImage === 'function') {
        native.writeClipboardImage(clip.content);
        showToast(t.copiedToast);
        return;
      }
    }
    handleCopyText(clip.content);
  };

  // Toggle Pin
  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setClips((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c))
    );
  };

  // Delete Single Clip
  const handleDeleteClip = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setClips((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) {
      const remaining = clips.filter((c) => c.id !== id);
      setSelectedId(remaining.length > 0 ? remaining[0].id : null);
    }
    showToast('클립이 삭제되었습니다.');
  };

  // Update Single Clip (from detail panel)
  const handleUpdateClip = (updated: ClipItem) => {
    setClips((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  // Filter & Search Logic
  const filteredClips = useMemo(() => {
    return clips
      .filter((clip) => {
        // Category filter
        if (filterCategory === 'pinned' && !clip.isPinned) return false;
        if (filterCategory === 'code' && clip.type !== 'code' && clip.type !== 'sql' && clip.type !== 'shell') return false;
        if (filterCategory === 'json' && clip.type !== 'json') return false;
        if (filterCategory === 'image' && clip.type !== 'image') return false;
        if (filterCategory === 'color' && clip.type !== 'color') return false;
        if (filterCategory === 'url' && clip.type !== 'url') return false;

        // Search query
        if (!searchQuery.trim()) return true;

        if (isRegexSearch) {
          try {
            const regex = new RegExp(searchQuery, 'i');
            return (
              regex.test(clip.content) ||
              (clip.note && regex.test(clip.note)) ||
              clip.tags.some((t) => regex.test(t))
            );
          } catch (e) {
            return false;
          }
        }

        const q = searchQuery.toLowerCase();
        return (
          clip.content.toLowerCase().includes(q) ||
          (clip.note && clip.note.toLowerCase().includes(q)) ||
          clip.tags.some((t) => t.toLowerCase().includes(q)) ||
          (clip.languageDetected && clip.languageDetected.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortOption === 'newest') return b.timestamp - a.timestamp;
        if (sortOption === 'oldest') return a.timestamp - b.timestamp;
        if (sortOption === 'charCount') return b.charCount - a.charCount;
        if (sortOption === 'copyCount') return (b.copyCount || 0) - (a.copyCount || 0);
        return 0;
      });
  }, [clips, filterCategory, searchQuery, isRegexSearch, sortOption]);

  // Selected Clip Object
  const selectedClip = useMemo(() => {
    return clips.find((c) => c.id === selectedId) || null;
  }, [clips, selectedId]);

  // Multi-select actions
  const handleToggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredClips.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredClips.map((c) => c.id)));
    }
  };

  const handleMergeSelected = () => {
    const selectedList = clips.filter((c) => selectedIds.has(c.id));
    if (selectedList.length === 0) return;
    const merged = selectedList.map((c) => c.content).join('\n\n---\n\n');
    handleCopyText(merged);
    showToast(`${selectedList.length}개 클립이 병합되어 복사되었습니다!`);
    setSelectedIds(new Set());
  };

  const handleDeleteSelected = () => {
    if (window.confirm(`선택한 ${selectedIds.size}개 클립을 삭제하시겠습니까?`)) {
      setClips((prev) => prev.filter((c) => !selectedIds.has(c.id)));
      setSelectedIds(new Set());
      showToast('선택한 항목이 삭제되었습니다.');
    }
  };

  const handlePinSelected = () => {
    setClips((prev) =>
      prev.map((c) => (selectedIds.has(c.id) ? { ...c, isPinned: true } : c))
    );
    showToast('선택한 항목이 고정되었습니다.');
    setSelectedIds(new Set());
  };

  // Clear all clips
  const handleClearAll = () => {
    if (window.confirm(t.clearAllConfirm)) {
      setClips((prev) => prev.filter((c) => c.isPinned));
      showToast('고정된 클립을 제외한 모든 기록이 삭제되었습니다.');
    }
  };

  // Export Data
  const handleExportData = async (format: 'json' | 'markdown' | 'txt') => {
    let output = '';
    if (format === 'json') {
      output = JSON.stringify(clips, null, 2);
    } else if (format === 'markdown') {
      output = clips
        .map(
          (c) =>
            `### [${c.type.toUpperCase()}] ${new Date(c.timestamp).toLocaleString()}\n${
              c.note ? `*메모: ${c.note}*\n` : ''
            }\`\`\`${c.languageDetected || ''}\n${c.content}\n\`\`\`\n`
        )
        .join('\n\n');
    } else {
      output = clips.map((c) => c.content).join('\n\n====================\n\n');
    }

    if (typeof window.electronAPI?.exportData === 'function') {
      const res = await window.electronAPI.exportData(output, format);
      if (res.success) showToast('파일로 내보내기가 완료되었습니다!');
    } else {
      const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dotori-clipboard-export.${format === 'markdown' ? 'md' : format}`;
      a.click();
      showToast('내보내기가 완료되었습니다!');
    }
  };

  // Import Data
  const handleImportData = async () => {
    if (typeof window.electronAPI?.importData === 'function') {
      const res = await window.electronAPI.importData();
      if (res && res.success && Array.isArray(res.data)) {
        setClips((prev) => [...res.data, ...prev]);
        showToast('클립보드 데이터를 성공적으로 가져왔습니다!');
      }
    } else {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = (e: any) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (re) => {
          try {
            const data = JSON.parse(re.target?.result as string);
            if (Array.isArray(data)) {
              setClips((prev) => [...data, ...prev]);
              showToast('클립보드 데이터를 성공적으로 가져왔습니다!');
            }
          } catch (err: any) {
            showToast('올바른 JSON 파일이 아닙니다.', 'error');
          }
        };
        reader.readAsText(file);
      };
      input.click();
    }
  };

  return (
    <div className="w-screen h-screen bg-[#0A0A0F] text-slate-100 flex flex-col overflow-hidden relative font-sans">
      {/* Background Multi-Point Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Smartphone Simulation Container vs Full Wide Desktop Container */}
      <div className={`w-full h-full flex flex-col overflow-hidden ${isSmartphoneView ? 'p-4 sm:p-6' : ''}`}>
        <div
          className={`flex flex-col flex-1 overflow-hidden transition-all duration-300 ${
            isSmartphoneView ? 'smartphone-frame' : 'w-full h-full'
          }`}
        >
          {/* Smartphone Dynamic Island Notch in Simulation Mode */}
          {isSmartphoneView && <div className="dynamic-island" />}

          {/* Header */}
          <Header
            version={appVersion}
            lang={lang}
            onLanguageChange={handleLanguageChange}
            isSmartphoneView={isSmartphoneView}
            onToggleView={handleToggleView}
            isMonitoring={isMonitoring}
            onToggleMonitoring={handleToggleMonitoring}
            onOpenMenu={() => setIsMenuOpen(true)}
            onQuickCapture={handleQuickCapture}
            onManualAdd={() => setIsManualAddOpen(true)}
            onOpenDevTools={() => setIsDevToolsOpen(true)}
          />

          {/* Main Dual-Pane Body */}
          <div className="flex-1 flex overflow-hidden relative">
            {filterCategory === 'library' ? (
              // Snippet Library View
              <SnippetVault
                snippets={snippets}
                onAddSnippet={(snip) => setSnippets((prev) => [snip, ...prev])}
                onDeleteSnippet={(id) => setSnippets((prev) => prev.filter((s) => s.id !== id))}
                onCopySnippet={handleCopyText}
                lang={lang}
              />
            ) : (
              // Dual Split View
              <>
                {/* Left Pane: Clip List with search & filters */}
                <div className={`w-full md:w-80 lg:w-96 xl:w-[420px] h-full shrink-0 flex flex-col ${selectedClip && isSmartphoneView ? 'hidden' : 'flex'}`}>
                  <ClipList
                    clips={filteredClips}
                    selectedId={selectedId}
                    onSelectClip={setSelectedId}
                    onTogglePin={handleTogglePin}
                    onCopyClip={handleCopyClip}
                    onDeleteClip={handleDeleteClip}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    isRegexSearch={isRegexSearch}
                    onToggleRegex={() => setIsRegexSearch(!isRegexSearch)}
                    filterCategory={filterCategory}
                    onFilterChange={setFilterCategory}
                    sortOption={sortOption}
                    onSortChange={setSortOption}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onSelectAll={handleSelectAll}
                    onMergeSelected={handleMergeSelected}
                    onDeleteSelected={handleDeleteSelected}
                    onPinSelected={handlePinSelected}
                    lang={lang}
                  />
                </div>

                {/* Right Pane: Inspector, Code Preview, and Live Transformer */}
                <div className={`flex-1 h-full flex flex-col overflow-hidden ${!selectedClip && isSmartphoneView ? 'hidden' : 'flex'}`}>
                  {isSmartphoneView && selectedClip && (
                    <button
                      onClick={() => setSelectedId(null)}
                      className="px-4 py-2 bg-[#12131D] border-b border-white/10 text-xs text-pink-400 font-bold flex items-center gap-1"
                    >
                      ← 목록으로 돌아가기
                    </button>
                  )}
                  <ClipDetail
                    clip={selectedClip}
                    onUpdateClip={handleUpdateClip}
                    onDeleteClip={handleDeleteClip}
                    onCopyText={handleCopyText}
                    lang={lang}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals & Dialogs */}
      <HamburgerMenu
        theme={theme}
        onSelectTheme={setTheme}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        lang={lang}
        onOpenTerms={() => setIsTermsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onExport={handleExportData}
        onImport={handleImportData}
        onClearAll={handleClearAll}
      />

      <TermsModal
        isOpen={isTermsOpen}
        isFirstLaunch={isFirstLaunch}
        onAgree={handleAgreeTerms}
        onClose={() => setIsTermsOpen(false)}
        lang={lang}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        version={appVersion}
        lang={lang}
        onOpenTerms={() => {
          setIsAboutOpen(false);
          setIsTermsOpen(true);
        }}
      />

      <DevToolsModal
        isOpen={isDevToolsOpen}
        onClose={() => setIsDevToolsOpen(false)}
        onCopyToClipboard={handleCopyText}
      />

      <ManualAddModal
        isOpen={isManualAddOpen}
        onClose={() => setIsManualAddOpen(false)}
        onAdd={(clip) => {
          setClips((prev) => [clip, ...prev]);
          setSelectedId(clip.id);
          showToast('클립이 등록되었습니다!');
        }}
      />

      {/* Floating Toast Notification */}
      <Toast message={toastMessage} type={toastType} />
    </div>
  );
};

export default App;

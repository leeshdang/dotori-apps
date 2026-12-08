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

import React, { useState, useEffect, useRef } from 'react';
import {
  AudioEngine,
  Track,
} from './audio/audioEngine';
import { translations, Language } from './i18n/translations';
import { parseAudioFile } from './utils/tagParser';
import { Header } from './components/Header';
import { HamburgerMenu } from './components/HamburgerMenu';
import { TermsModal } from './components/TermsModal';
import { AboutModal } from './components/AboutModal';
import { TagEditorModal } from './components/TagEditorModal';
import { PlayerControls } from './components/PlayerControls';
import { EqualizerPanel } from './components/EqualizerPanel';
import { AudioFxPanel } from './components/AudioFxPanel';
import { PlaylistPanel, Playlist } from './components/PlaylistPanel';
import { LyricsViewer } from './components/LyricsViewer';
import { Visualizer } from './components/Visualizer';
import { MobileLayout } from './components/mobile/MobileLayout';
import {
  Music,
  Sliders,
  ListMusic,
  AlignLeft,
  Activity,
  Disc3,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';

const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-default',
    name: '기본 재생목록 (My Favorites)',
    tracks: [],
    createdAt: Date.now(),
  },
];

export default function App() {

  const [theme, setTheme] = useState<'dotori' | 'fresh-white'>(() => {
    return localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('theme-fresh-white', theme === 'fresh-white');
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);

  // 1. Language state
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('dotori_lang') as Language;
    if (saved && ['ko', 'en', 'ja', 'zh'].includes(saved)) return saved;
    return 'ko';
  });
  const t = translations[lang] || translations.ko;

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };

  // 2. Terms of Use state
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isFirstLaunchTerms, setIsFirstLaunchTerms] = useState(false);

  useEffect(() => {
    const agreed = localStorage.getItem('dotori_terms_agreed') === 'true';
    if (!agreed) {
      setIsFirstLaunchTerms(true);
      setIsTermsOpen(true);
    }
  }, []);

  const handleAgreeTerms = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    setIsTermsOpen(false);
    setIsFirstLaunchTerms(false);
  };

  const handleDisagreeTerms = () => {
    const api = (window as any).electronAPI;
    if (isElectron && typeof api?.quitApp === 'function') {
      api.quitApp();
    } else if (isElectron && typeof api?.closeApp === 'function') {
      api.closeApp();
    } else {
      window.close();
    }
  };

  // 3. Modals & Menu
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isPhoneFrame, setIsPhoneFrame] = useState(false);
  const [isTagEditorOpen, setIsTagEditorOpen] = useState(false);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const [importStatus, setImportStatus] = useState<{ isImporting: boolean; current: number; total: number } | null>(null);

  // Device & window detection: keep mobile UI on phones even in landscape
  const [isMobileDevice] = useState(() => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent || '';
    const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    const isCap = !!(window as any).Capacitor;
    return isMobileUA || isCap;
  });

  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isPhoneView = isPhoneFrame || isMobileDevice || windowWidth < 768;

  // 4. Tabs for PC view
  type TabType = 'nowPlaying' | 'equalizer' | 'fx' | 'playlist' | 'lyrics';
  const [activeTab, setActiveTab] = useState<TabType>('nowPlaying');

  // 5. Visualizer Mode
  const [visMode, setVisMode] = useState<'spectrum' | 'waveform' | 'circular'>('spectrum');

  // 6. Playlists & Tracks
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem('dotori_dmp_playlists');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_PLAYLISTS;
  });

  const [activePlaylistId, setActivePlaylistId] = useState<string>(() => {
    return playlists[0]?.id || 'pl-default';
  });

  const activePlaylist = playlists.find((p) => p.id === activePlaylistId) || playlists[0];

  useEffect(() => {
    try {
      // Sanitize playlists: strip giant Base64 strings or non-serializable objects
      const sanitized = playlists.map((pl) => ({
        ...pl,
        tracks: pl.tracks.map((t) => ({
          id: t.id,
          title: t.title,
          artist: t.artist,
          album: t.album,
          duration: t.duration,
          fileName: t.fileName,
          filePath: t.filePath,
          lyrics: t.lyrics,
          syncedLyrics: t.syncedLyrics,
          // Only save small string covers (<50KB), never giant base64 images
          cover: t.cover && t.cover.startsWith('data:') && t.cover.length > 50000 ? undefined : t.cover,
        })),
      }));
      localStorage.setItem('dotori_dmp_playlists', JSON.stringify(sanitized));
    } catch (e) {
      console.warn('Warning: localStorage save failed (quota exceeded):', e);
      try {
        // Minimal emergency fallback
        const minimal = playlists.map((pl) => ({
          id: pl.id,
          name: pl.name,
          tracks: pl.tracks.map((t) => ({
            id: t.id,
            title: t.title,
            artist: t.artist,
            duration: t.duration,
            fileName: t.fileName,
          })),
        }));
        localStorage.setItem('dotori_dmp_playlists', JSON.stringify(minimal));
      } catch (innerErr) {
        console.error('Critical localStorage failure:', innerErr);
      }
    }
  }, [playlists]);

  // 7. Player States
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('all');
  const [isShuffle, setIsShuffle] = useState(false);
  const [sleepMinutesLeft, setSleepMinutesLeft] = useState<number | null>(null);
  const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);

  // A-B Loop states
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const [isLoopActive, setIsLoopActive] = useState(false);

  // Re-render trigger for Audio Engine state
  const [, setFxTick] = useState(0);
  const triggerFxUpdate = () => setFxTick((v) => v + 1);

  // Electron API presence
  const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI?.isElectron;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Engine instance
  const engine = AudioEngine.getInstance();

  // Audio Event Listeners
  useEffect(() => {
    const audio = engine.audio;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => handleTrackEnded();

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [currentTrack, repeatMode, activePlaylist, isShuffle]);

  // Electron Tray Action Listener & IPC
  useEffect(() => {
    const api = (window as any).electronAPI;
    if (isElectron && typeof api?.onTrayAction === 'function') {
      const unsub = api.onTrayAction((action: string) => {
        if (action === 'toggle-play') {
          handleTogglePlay();
        } else if (action === 'next') {
          handleNext();
        } else if (action === 'prev') {
          handlePrev();
        }
      });
      return () => {
        if (typeof unsub === 'function') unsub();
      };
    }
  }, [isPlaying, currentTrack, activePlaylist]);

  // Sync with Tray and MediaSession
  useEffect(() => {
    const api = (window as any).electronAPI;
    if (isElectron && currentTrack && typeof api?.updateTrackInfo === 'function') {
      api.updateTrackInfo({
        title: `${currentTrack.title} - ${currentTrack.artist}`,
        playing: isPlaying,
      });
    }

    if (currentTrack) {
      engine.updateMediaSession(
        currentTrack,
        handleTogglePlay,
        handleTogglePlay,
        handlePrev,
        handleNext
      );
    }
  }, [currentTrack, isPlaying]);

  // Sleep Timer interval
  useEffect(() => {
    if (sleepMinutesLeft === null) {
      if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
      return;
    }

    sleepTimerRef.current = setInterval(() => {
      setSleepMinutesLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(sleepTimerRef.current!);
          engine.audio.pause();
          setIsPlaying(false);
          return null;
        }
        return prev - 1;
      });
    }, 60000);

    return () => {
      if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
    };
  }, [sleepMinutesLeft]);

  // Keyboard Shortcuts (Space, Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleSeek(Math.min(duration, currentTime + 5));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleSeek(Math.max(0, currentTime - 5));
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        handleVolumeChange(Math.min(1, volume + 0.05));
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        handleVolumeChange(Math.max(0, volume - 0.05));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, currentTime, duration, volume]);

  // Track Playback Handlers (with Crossfade support)
  const playTrack = async (track: Track) => {
    await engine.resumeContext();

    if (engine.isCrossfadeEnabled && isPlaying) {
      await engine.fadeOut();
    }

    setCurrentTrack(track);
    engine.audio.src = track.url;
    try {
      await engine.audio.play();
      setIsPlaying(true);
      if (engine.isCrossfadeEnabled) {
        engine.fadeIn(volume);
      }
    } catch (e) {
      console.warn('Playback error:', e);
    }
  };

  const handleTogglePlay = async () => {
    await engine.resumeContext();
    if (!currentTrack) {
      if (activePlaylist.tracks.length > 0) {
        playTrack(activePlaylist.tracks[0]);
      }
      return;
    }

    if (isPlaying) {
      if (engine.isCrossfadeEnabled) {
        await engine.fadeOut();
        setIsPlaying(false);
      } else {
        engine.audio.pause();
        setIsPlaying(false);
      }
    } else {
      try {
        await engine.audio.play();
        setIsPlaying(true);
        if (engine.isCrossfadeEnabled) {
          engine.fadeIn(volume);
        }
      } catch (e) {
        console.warn('Play error:', e);
      }
    }
  };

  const handleNext = () => {
    if (!activePlaylist.tracks.length) return;
    if (isShuffle) {
      const randIdx = Math.floor(Math.random() * activePlaylist.tracks.length);
      playTrack(activePlaylist.tracks[randIdx]);
      return;
    }

    const curIdx = activePlaylist.tracks.findIndex((t) => t.id === currentTrack?.id);
    const nextIdx = (curIdx + 1) % activePlaylist.tracks.length;
    playTrack(activePlaylist.tracks[nextIdx]);
  };

  const handlePrev = () => {
    if (!activePlaylist.tracks.length) return;
    if (currentTime > 3) {
      handleSeek(0);
      return;
    }

    const curIdx = activePlaylist.tracks.findIndex((t) => t.id === currentTrack?.id);
    const prevIdx = (curIdx - 1 + activePlaylist.tracks.length) % activePlaylist.tracks.length;
    playTrack(activePlaylist.tracks[prevIdx]);
  };

  const handleTrackEnded = () => {
    if (repeatMode === 'one') {
      engine.audio.currentTime = 0;
      engine.audio.play();
    } else if (repeatMode === 'all') {
      handleNext();
    } else {
      const curIdx = activePlaylist.tracks.findIndex((t) => t.id === currentTrack?.id);
      if (curIdx < activePlaylist.tracks.length - 1) {
        handleNext();
      } else {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (time: number) => {
    engine.audio.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    engine.setVolume(val);
    if (isMuted && val > 0) {
      setIsMuted(false);
    }
  };

  const handleToggleMute = () => {
    if (isMuted) {
      engine.setVolume(volume);
      setIsMuted(false);
    } else {
      engine.setVolume(0);
      setIsMuted(true);
    }
  };

  const handleToggleShuffle = () => {
    setIsShuffle(!isShuffle);
  };

  const handleToggleRepeat = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  const handleChangeSpeed = (rate: number) => {
    setPlaybackRate(rate);
    engine.setPlaybackRate(rate);
  };

  const handleSetSleepTimer = (min: number | null) => {
    setSleepMinutesLeft(min);
  };

  const handleSetLoopA = () => {
    engine.setLoopA();
    setLoopA(engine.loopA);
    setIsLoopActive(engine.isLoopActive);
  };

  const handleSetLoopB = () => {
    engine.setLoopB();
    setLoopB(engine.loopB);
    setIsLoopActive(engine.isLoopActive);
  };

  const handleClearLoop = () => {
    engine.clearLoop();
    setLoopA(null);
    setLoopB(null);
    setIsLoopActive(false);
  };

  // Playlist Management
  const handleCreatePlaylist = (name: string) => {
    const newPl: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      tracks: [],
      createdAt: Date.now(),
    };
    setPlaylists([...playlists, newPl]);
    setActivePlaylistId(newPl.id);
  };

  const handleDeletePlaylist = (id: string) => {
    const remaining = playlists.filter((p) => p.id !== id);
    if (remaining.length > 0) {
      setPlaylists(remaining);
      if (activePlaylistId === id) {
        setActivePlaylistId(remaining[0].id);
      }
    }
  };

  const handleRemoveTrack = (trackId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === activePlaylistId) {
          return {
            ...pl,
            tracks: pl.tracks.filter((t) => t.id !== trackId),
          };
        }
        return pl;
      })
    );
  };

  // Tag & Lyrics Editor Save
  const handleSaveTrackTags = (updatedTrack: Track) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === activePlaylistId) {
          return {
            ...pl,
            tracks: pl.tracks.map((t) => (t.id === updatedTrack.id ? updatedTrack : t)),
          };
        }
        return pl;
      })
    );
    if (currentTrack?.id === updatedTrack.id) {
      setCurrentTrack(updatedTrack);
    }
  };

  // Add Files (Web File Input or Electron Dialog)
  const handleAddFiles = async () => {
    const api = (window as any).electronAPI;
    if (isElectron && !api?.isWebView2 && typeof api?.openAudioFiles === 'function') {
      const filePaths: string[] = await api.openAudioFiles();
      if (filePaths && filePaths.length > 0) {
        processFilePaths(filePaths);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleAddFolder = async () => {
    const api = (window as any).electronAPI;
    if (isElectron && !api?.isWebView2 && typeof api?.openAudioFolder === 'function') {
      const filePaths: string[] = await api.openAudioFolder();
      if (filePaths && filePaths.length > 0) {
        processFilePaths(filePaths);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const processFilePaths = (paths: string[]) => {
    const newTracks: Track[] = paths.map((p) => {
      const fileName = p.split(/[\\/]/).pop() || 'Unknown Track';
      const cleanName = fileName.replace(/\.[^/.]+$/, '');
      let title = cleanName;
      let artist = '알 수 없는 아티스트';
      if (cleanName.includes(' - ')) {
        const parts = cleanName.split(' - ');
        artist = parts[0].trim();
        title = parts.slice(1).join(' - ').trim();
      }
      return {
        id: `track-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title,
        artist,
        album: '로컬 오디오',
        duration: 0,
        url: `file://${p}`,
        filePath: p,
        fileName,
      };
    });

    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === activePlaylistId) {
          return {
            ...pl,
            tracks: [...pl.tracks, ...newTracks],
          };
        }
        return pl;
      })
    );

    if (!currentTrack && newTracks.length > 0) {
      playTrack(newTracks[0]);
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    setImportStatus({ isImporting: true, current: 0, total: fileList.length });

    const parsedTracks: Track[] = [];
    for (let i = 0; i < fileList.length; i++) {
      setImportStatus({ isImporting: true, current: i + 1, total: fileList.length });
      try {
        const file = fileList[i];
        const trk = await parseAudioFile(file);
        parsedTracks.push(trk);
      } catch (err) {
        console.error('Error parsing audio file:', fileList[i]?.name, err);
      }
      // Give the JS event loop a brief yield for rendering progress
      if (fileList.length > 2) {
        await new Promise((r) => setTimeout(r, 10));
      }
    }

    if (parsedTracks.length > 0) {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id === activePlaylistId) {
            return {
              ...pl,
              tracks: [...pl.tracks, ...parsedTracks],
            };
          }
          return pl;
        })
      );

      if (!currentTrack) {
        playTrack(parsedTracks[0]);
      }
    }

    setImportStatus(null);
    e.target.value = '';
  };

  // Export / Import Playlists
  const handleExportPlaylists = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(playlists, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Dotori_Playlists_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportPlaylists = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          setPlaylists(imported);
          setActivePlaylistId(imported[0]?.id || 'pl-default');
          alert('플레이리스트를 성공적으로 불러왔습니다!');
        }
      } catch (err) {
        alert('올바른 플레이리스트 JSON 형식이 아닙니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Drag & drop support
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const parsedTracks: Track[] = [];
      for (let i = 0; i < files.length; i++) {
        if (
          files[i].type.startsWith('audio/') ||
          files[i].name.match(/\.(mp3|wav|ogg|flac|m4a|aac)$/i)
        ) {
          const trk = await parseAudioFile(files[i]);
          parsedTracks.push(trk);
        }
      }
      if (parsedTracks.length > 0) {
        setPlaylists((prev) =>
          prev.map((pl) => {
            if (pl.id === activePlaylistId) {
              return { ...pl, tracks: [...pl.tracks, ...parsedTracks] };
            }
            return pl;
          })
        );
        if (!currentTrack) {
          playTrack(parsedTracks[0]);
        }
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Minimize to Tray
  const handleMinimizeToTray = () => {
    const api = (window as any).electronAPI;
    if (isElectron && typeof api?.minimizeToTray === 'function') {
      api.minimizeToTray();
    } else if (isElectron && typeof api?.minimizeApp === 'function') {
      api.minimizeApp();
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className={`h-[100dvh] w-screen flex flex-col mesh-glow-bg text-gray-100 overflow-hidden font-sans relative ${
        isPhoneFrame ? 'items-center justify-center p-2 sm:p-6 bg-black' : ''
      }`}
    >
      {/* Hidden file input for web fallback */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Frame Container */}
      <div
        className={`flex flex-col h-full w-full bg-[#090A10]/95 backdrop-blur-2xl overflow-hidden ${
          isPhoneFrame
            ? 'max-w-[420px] max-h-[860px] rounded-[44px] border-[6px] border-neutral-800 shadow-[0_0_60px_rgba(219,39,119,0.3)] relative'
            : ''
        }`}
      >
        {/* Smartphone Dynamic Island Notch (Only in phone frame mode) */}
        {isPhoneFrame && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-50 flex items-center justify-center border border-white/10 pointer-events-none">
            <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 mr-2" />
            <div className="w-2 h-2 rounded-full bg-indigo-950" />
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* BRANCH A: SMARTPHONE DEDICATED LAYOUT (Individual Mobile UI)  */}
        {/* ------------------------------------------------------------- */}
        {isPhoneView ? (
          <MobileLayout
            t={t}
            currentLang={lang}
            onLanguageChange={handleLanguageChange}
            onToggleMenu={() => setIsMenuOpen(true)}
            onToggleWideView={() => setIsPhoneFrame(false)}
            playlists={playlists}
            activePlaylistId={activePlaylistId}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            volume={volume}
            isMuted={isMuted}
            playbackRate={playbackRate}
            repeatMode={repeatMode}
            isShuffle={isShuffle}
            sleepMinutesLeft={sleepMinutesLeft}
            loopA={loopA}
            loopB={loopB}
            isLoopActive={isLoopActive}
            visMode={visMode}
            onChangeVisMode={setVisMode}
            onTogglePlay={handleTogglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onSeek={handleSeek}
            onVolumeChange={handleVolumeChange}
            onToggleMute={handleToggleMute}
            onToggleShuffle={handleToggleShuffle}
            onToggleRepeat={handleToggleRepeat}
            onChangeSpeed={handleChangeSpeed}
            onSetSleepTimer={handleSetSleepTimer}
            onSetLoopA={handleSetLoopA}
            onSetLoopB={handleSetLoopB}
            onClearLoop={handleClearLoop}
            onSelectPlaylist={setActivePlaylistId}
            onCreatePlaylist={handleCreatePlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onAddFiles={handleAddFiles}
            onAddFolder={handleAddFolder}
            onSelectTrack={playTrack}
            onRemoveTrack={handleRemoveTrack}
            onEditTrack={(track) => {
              setEditingTrack(track);
              setIsTagEditorOpen(true);
            }}
            onExportPlaylists={handleExportPlaylists}
            onImportPlaylists={handleImportPlaylists}
            onTriggerFxUpdate={triggerFxUpdate}
          />
        ) : (
          /* ------------------------------------------------------------- */
          /* BRANCH B: PC DESKTOP WIDE LAYOUT (Individual Desktop PC UI)  */
          /* ------------------------------------------------------------- */
          <>
            {/* 1. Desktop Header */}
            <Header
              t={t}
              currentLang={lang}
              onLanguageChange={handleLanguageChange}
              onToggleMenu={() => setIsMenuOpen(true)}
              isPhoneFrame={isPhoneFrame}
              onTogglePhoneFrame={() => setIsPhoneFrame(true)}
              isPlaying={isPlaying}
              trackTitle={currentTrack?.title}
              onMinimizeToTray={handleMinimizeToTray}
              isElectron={isElectron}
            />

            {/* 2. Desktop Workspace (Dual-Pane Split / Tabs) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar flex flex-col gap-6">
              {/* Navigation Pill Tabs */}
              <div className="flex flex-wrap items-center justify-start gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/5 w-fit self-start">
                <button
                  onClick={() => setActiveTab('nowPlaying')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'nowPlaying'
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span>{t.tabNowPlaying}</span>
                </button>

                <button
                  onClick={() => setActiveTab('equalizer')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'equalizer'
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>{t.tabEqualizer}</span>
                </button>

                <button
                  onClick={() => setActiveTab('fx')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'fx'
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{t.tabFx}</span>
                </button>

                <button
                  onClick={() => setActiveTab('playlist')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'playlist'
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <ListMusic className="w-4 h-4" />
                  <span>{t.tabPlaylist}</span>
                </button>

                <button
                  onClick={() => setActiveTab('lyrics')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'lyrics'
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <AlignLeft className="w-4 h-4" />
                  <span>{t.tabLyrics}</span>
                </button>
              </div>

              {/* Tab 1: Now Playing View with Visualizer */}
              {activeTab === 'nowPlaying' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
                  {/* Left Column: Vinyl Disc / Album Art & Track Meta */}
                  <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#12131D]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl gap-5 text-center">
                    {/* Vinyl Disc Container */}
                    <div className="relative w-48 h-48 sm:w-60 sm:h-60 rounded-full p-2 bg-gradient-to-tr from-pink-500 via-indigo-600 to-sky-400 shadow-2xl shadow-pink-500/20 flex items-center justify-center">
                      <div
                        className={`w-full h-full rounded-full bg-[#0a0a0f] border-4 border-neutral-900 shadow-inner flex items-center justify-center overflow-hidden relative ${
                          isPlaying ? 'animate-[spin_18s_linear_infinite]' : ''
                        }`}
                      >
                        {/* Vinyl Grooves */}
                        <div className="absolute inset-2 rounded-full border border-white/5 pointer-events-none" />
                        <div className="absolute inset-6 rounded-full border border-white/5 pointer-events-none" />
                        <div className="absolute inset-10 rounded-full border border-white/5 pointer-events-none" />
                        <div className="absolute inset-14 rounded-full border border-white/5 pointer-events-none" />

                        {/* Center Album Art Label */}
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-pink-500/40 shadow-lg relative flex items-center justify-center bg-black/60">
                          {currentTrack?.cover ? (
                            <img
                              src={currentTrack.cover}
                              alt="Album Art"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Disc3 className="w-12 h-12 text-pink-400" />
                          )}
                          <div className="w-4 h-4 rounded-full bg-[#090A10] border border-white/30 absolute" />
                        </div>
                      </div>
                    </div>

                    {/* Track Details */}
                    <div className="w-full">
                      <h3 className="text-lg sm:text-xl font-extrabold text-white truncate px-2">
                        {currentTrack?.title || t.noTrackPlaying}
                      </h3>
                      <p className="text-xs sm:text-sm text-pink-300 font-medium truncate mt-1">
                        {currentTrack?.artist || 'Dotori MP3 Player'}
                      </p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">
                        {currentTrack?.album || 'High-Resolution Audio'}
                      </p>
                    </div>

                    {/* Background Playing Notice Banner */}
                    <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-3 flex items-center gap-2.5 text-left">
                      <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <p className="text-[11px] text-gray-300 leading-snug">
                        {t.backgroundPlayingNotice}
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Audio Visualizer & Quick Preview */}
                  <div className="lg:col-span-7 flex flex-col gap-5">
                    {/* Visualizer Card */}
                    <div className="bg-[#12131D]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-pink-400" />
                          <span className="text-xs font-bold text-gray-200">
                            {t.visMode}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setVisMode('spectrum')}
                            className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                              visMode === 'spectrum'
                                ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                                : 'bg-white/5 text-gray-400 hover:text-white'
                            }`}
                          >
                            {t.visSpectrum}
                          </button>
                          <button
                            onClick={() => setVisMode('waveform')}
                            className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                              visMode === 'waveform'
                                ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                                : 'bg-white/5 text-gray-400 hover:text-white'
                            }`}
                          >
                            {t.visWaveform}
                          </button>
                          <button
                            onClick={() => setVisMode('circular')}
                            className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                              visMode === 'circular'
                                ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                                : 'bg-white/5 text-gray-400 hover:text-white'
                            }`}
                          >
                            {t.visCircular}
                          </button>
                        </div>
                      </div>

                      <Visualizer mode={visMode} isPlaying={isPlaying} />
                    </div>

                    {/* Quick Playlist Preview */}
                    <div className="bg-[#12131D]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl flex-1 flex flex-col gap-3">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="text-xs font-bold text-gray-200 flex items-center gap-2">
                          <ListMusic className="w-4 h-4 text-indigo-400" />
                          {activePlaylist.name} ({activePlaylist.tracks.length}곡)
                        </span>
                        <button
                          onClick={() => setActiveTab('playlist')}
                          className="text-xs text-pink-400 hover:text-pink-300 font-medium"
                        >
                          전체 보기 &gt;
                        </button>
                      </div>

                      <div className="overflow-y-auto max-h-[180px] space-y-1.5 custom-scrollbar pr-1">
                        {activePlaylist.tracks.slice(0, 5).map((trk, i) => (
                          <div
                            key={trk.id}
                            onClick={() => playTrack(trk)}
                            className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition ${
                              currentTrack?.id === trk.id
                                ? 'bg-pink-500/20 text-pink-300 font-bold'
                                : 'hover:bg-white/5 text-gray-300'
                            }`}
                          >
                            <span className="truncate max-w-[280px]">
                              {i + 1}. {trk.title}
                            </span>
                            <span className="text-[10px] text-gray-500">
                              {trk.artist}
                            </span>
                          </div>
                        ))}
                        {activePlaylist.tracks.length === 0 && (
                          <p className="text-xs text-gray-500 text-center py-6">
                            {t.dragDropHint}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Equalizer Panel */}
              {activeTab === 'equalizer' && (
                <EqualizerPanel t={t} onUpdate={triggerFxUpdate} isMobile={false} />
              )}

              {/* Tab 3: Audio FX Panel */}
              {activeTab === 'fx' && (
                <AudioFxPanel t={t} onUpdate={triggerFxUpdate} isMobile={false} />
              )}

              {/* Tab 4: Playlist Panel */}
              {activeTab === 'playlist' && (
                <PlaylistPanel
                  t={t}
                  playlists={playlists}
                  activePlaylistId={activePlaylistId}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onSelectPlaylist={setActivePlaylistId}
                  onCreatePlaylist={handleCreatePlaylist}
                  onDeletePlaylist={handleDeletePlaylist}
                  onAddFiles={handleAddFiles}
                  onAddFolder={handleAddFolder}
                  onSelectTrack={playTrack}
                  onRemoveTrack={handleRemoveTrack}
                  onEditTrack={(track) => {
                    setEditingTrack(track);
                    setIsTagEditorOpen(true);
                  }}
                  onExportPlaylists={handleExportPlaylists}
                  onImportPlaylists={handleImportPlaylists}
                />
              )}

              {/* Tab 5: Lyrics Viewer */}
              {activeTab === 'lyrics' && (
                <LyricsViewer
                  track={currentTrack}
                  currentTime={currentTime}
                  t={t}
                  onSeek={handleSeek}
                />
              )}
            </div>

            {/* 3. Desktop Bottom Player Controls */}
            <PlayerControls
              t={t}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              volume={volume}
              isMuted={isMuted}
              playbackRate={playbackRate}
              repeatMode={repeatMode}
              isShuffle={isShuffle}
              sleepMinutesLeft={sleepMinutesLeft}
              loopA={loopA}
              loopB={loopB}
              isLoopActive={isLoopActive}
              onTogglePlay={handleTogglePlay}
              onPrev={handlePrev}
              onNext={handleNext}
              onSeek={handleSeek}
              onVolumeChange={handleVolumeChange}
              onToggleMute={handleToggleMute}
              onToggleShuffle={handleToggleShuffle}
              onToggleRepeat={handleToggleRepeat}
              onChangeSpeed={handleChangeSpeed}
              onSetSleepTimer={handleSetSleepTimer}
              onSetLoopA={handleSetLoopA}
              onSetLoopB={handleSetLoopB}
              onClearLoop={handleClearLoop}
            />
          </>
        )}
      </div>

      {/* Common Modals */}
      <HamburgerMenu
        theme={theme}
        onSelectTheme={setTheme}
        isOpen={isMenuOpen}
        t={t}
        onClose={() => setIsMenuOpen(false)}
        onOpenTerms={() => setIsTermsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      <TermsModal
        isOpen={isTermsOpen}
        isFirstLaunch={isFirstLaunchTerms}
        t={t}
        onAgree={handleAgreeTerms}
        onDisagree={handleDisagreeTerms}
      />

      <AboutModal
        isOpen={isAboutOpen}
        t={t}
        onClose={() => setIsAboutOpen(false)}
        onOpenTerms={() => {
          setIsAboutOpen(false);
          setIsTermsOpen(true);
        }}
      />

      <TagEditorModal
        isOpen={isTagEditorOpen}
        track={editingTrack}
        t={t}
        onClose={() => setIsTagEditorOpen(false)}
        onSave={handleSaveTrackTags}
      />

      {/* File Import Loading Modal */}
      {importStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-[#12131D] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-4 max-w-xs w-full text-center">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/20 text-pink-400 flex items-center justify-center border border-pink-500/30">
              <div className="w-6 h-6 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">음악 파일 분석 및 추가 중...</h3>
              <p className="text-xs text-gray-400 mt-1 font-mono">
                {importStatus.current} / {importStatus.total} 곡 완료
              </p>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-pink-500 to-indigo-500 h-full transition-all duration-150"
                style={{
                  width: `${(importStatus.current / Math.max(1, importStatus.total)) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { Language } from './i18n/translations';
import { Navigation } from './components/Navigation';
import { TimelineBar } from './components/TimelineBar';
import { VideoPlayerCanvas } from './components/VideoPlayerCanvas';
import { EditPanel } from './components/panels/EditPanel';
import { FiltersPanel } from './components/panels/FiltersPanel';
import { SubtitlesPanel } from './components/panels/SubtitlesPanel';
import { AudioPanel } from './components/panels/AudioPanel';
import { TemplatesPanel } from './components/panels/TemplatesPanel';
import { StickersPanel } from './components/panels/StickersPanel';
import { ChromaKeyPanel } from './components/panels/ChromaKeyPanel';
import { ExportModal } from './components/ExportModal';
import { QuickRecordModal } from './components/QuickRecordModal';
import { TermsNoticeModal } from './components/TermsNoticeModal';
import {
  VideoClip,
  SubtitleTrack,
  AudioTrack,
  StickerOverlay,
  AspectRatioType,
  TabType,
  TemplatePreset,
  DVEProjectData,
} from './types';
import { createProceduralDemoVideo, TEMPLATE_PRESETS } from './utils/sampleAssets';

const STORAGE_KEY = 'dve_project_state_v1';
const TERMS_AGREED_KEY = 'dotori_terms_agreed';

export default function App() {
  // Language state
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('dotori_lang') as Language;
    return saved && ['ko', 'en', 'ja', 'zh'].includes(saved) ? saved : 'ko';
  });

  const handleSelectLanguage = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };


  const [theme, setTheme] = useState<'dotori' | 'fresh-white'>(() => {
    return localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('theme-fresh-white', theme === 'fresh-white');
    localStorage.setItem('dotori_theme', theme);
  }, [theme]);
  const [activeTab, setActiveTab] = useState<TabType>('edit');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>('9:16');
  const [isPhoneFrame, setIsPhoneFrame] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isQuickRecordOpen, setIsQuickRecordOpen] = useState(false);
  const [hasAgreedTerms, setHasAgreedTerms] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TERMS_AGREED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  const handleAgreeTerms = () => {
    try {
      localStorage.setItem(TERMS_AGREED_KEY, 'true');
    } catch (e) {
      console.error(e);
    }
    setHasAgreedTerms(true);
    setIsTermsModalOpen(false);
  };

  // Video and Playback States
  const [clip, setClip] = useState<VideoClip | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(6.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoop, setIsLoop] = useState(true);

  // Multi-tracks
  const [subtitles, setSubtitles] = useState<SubtitleTrack[]>([]);
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [stickers, setStickers] = useState<StickerOverlay[]>([]);

  // Selection
  const [selectedSubtitleId, setSelectedSubtitleId] = useState<string | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioElementsRef = useRef<{ [id: string]: HTMLAudioElement }>({});

  // 1. Initial Load: Load Sample Demo if empty
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data: DVEProjectData = JSON.parse(saved);
        if (data.clips && data.clips.length > 0) {
          setAspectRatio(data.aspectRatio || '9:16');
          setClip(data.clips[0]);
          setSubtitles(data.subtitles || []);
          setAudioTracks(data.audioTracks || []);
          setStickers(data.stickers || []);
          return;
        }
      }
    } catch (e) {
      console.error(e);
    }

    // Default load sample demo
    handleLoadSampleDemo();
  }, []);

  // 2. Save project state to localStorage on updates
  useEffect(() => {
    if (!clip) return;
    try {
      const projectData: DVEProjectData = {
        version: '1.0.0',
        title: clip.name || 'Dotori Video Project',
        updatedAt: Date.now(),
        aspectRatio,
        clips: [clip],
        subtitles,
        audioTracks,
        stickers,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projectData));
    } catch (e) {
      console.error(e);
    }
  }, [aspectRatio, clip, subtitles, audioTracks, stickers]);

  // Load Procedural Sample Demo
  const handleLoadSampleDemo = async () => {
    setIsPlaying(false);
    try {
      const demo = await createProceduralDemoVideo('Dotori Shorts Creator', 6.0);
      const newClip: VideoClip = {
        id: `demo_${Date.now()}`,
        name: 'Dotori_Shorts_Sample.webm',
        url: demo.url,
        duration: demo.duration,
        trimStart: 0,
        trimEnd: demo.duration,
        speed: 1.0,
        volume: 1.0,
        rotation: 0,
        flipH: false,
        flipV: false,
        filters: {
          brightness: 105,
          contrast: 105,
          saturation: 110,
          blur: 0,
          warmth: 0,
          exposure: 0,
        },
        effect: 'none',
        chromaKey: {
          enabled: false,
          color: '#00ff00',
          similarity: 45,
          smoothness: 20,
          bgType: 'color',
          bgColor: '#1e1b4b',
          bgGradient: '',
        },
      };

      const demoSubtitles: SubtitleTrack[] = [
        {
          id: 'sub_demo_1',
          text: '🌰 Dotori Video Editor',
          startTime: 0.5,
          endTime: 3.0,
          font: 'Black Han Sans',
          fontSize: 40,
          color: '#ffffff',
          strokeColor: '#ec4899',
          strokeWidth: 5,
          bgColor: 'rgba(0, 0, 0, 0.75)',
          bgPadding: 18,
          hasBackground: true,
          posX: 50,
          posY: 78,
          animation: 'pop',
          textAlign: 'center',
        },
        {
          id: 'sub_demo_2',
          text: '✨ 숏폼 영상 3초 완성!',
          startTime: 3.2,
          endTime: 5.8,
          font: 'Do Hyeon',
          fontSize: 38,
          color: '#facc15',
          strokeColor: '#000000',
          strokeWidth: 4,
          bgColor: 'rgba(0, 0, 0, 0.75)',
          bgPadding: 16,
          hasBackground: true,
          posX: 50,
          posY: 78,
          animation: 'typewriter',
          textAlign: 'center',
        },
      ];

      const demoStickers: StickerOverlay[] = [
        {
          id: 'stk_demo_1',
          name: 'Fire',
          type: 'emoji',
          content: '🔥',
          posX: 82,
          posY: 18,
          scale: 1.3,
          rotation: 0,
          startTime: 0,
          endTime: 6,
          animation: 'bounce',
        },
      ];

      setClip(newClip);
      setDuration(demo.duration);
      setCurrentTime(0);
      setSubtitles(demoSubtitles);
      setStickers(demoStickers);
      setAudioTracks([]);
    } catch (err) {
      console.error(err);
    }
  };

  // Playback sync with Video element and Audio tracks
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isPlaying]);

  // Synchronize playback position and loop
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      const cur = video.currentTime;
      setCurrentTime(cur);

      // Check trim bounds
      if (clip && (cur >= clip.trimEnd || cur >= duration)) {
        if (isLoop) {
          video.currentTime = clip.trimStart || 0;
          video.play().catch(() => {});
        } else {
          setIsPlaying(false);
          video.currentTime = clip.trimStart || 0;
        }
      }
    };

    const onLoadedMetadata = () => {
      if (video.duration && !isNaN(video.duration)) {
        setDuration(video.duration);
        if (clip && clip.trimEnd === 0) {
          setClip({ ...clip, trimEnd: video.duration });
        }
      }
    };

    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
    };
  }, [clip, duration, isLoop]);

  // Seek handler
  const handleSeek = (time: number) => {
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  // Play/Pause toggle
  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Clip update handler
  const handleUpdateClip = (updates: Partial<VideoClip>) => {
    if (!clip) return;
    const updated = { ...clip, ...updates };
    setClip(updated);

    if (updates.speed !== undefined && videoRef.current) {
      videoRef.current.playbackRate = updates.speed;
    }
    if (updates.volume !== undefined && videoRef.current) {
      videoRef.current.volume = updates.volume;
    }
  };

  // User uploaded video file
  const handleUploadVideo = (file: File) => {
    const url = URL.createObjectURL(file);
    const videoElem = document.createElement('video');
    videoElem.src = url;
    videoElem.onloadedmetadata = () => {
      const dur = videoElem.duration || 10;
      const newClip: VideoClip = {
        id: `clip_${Date.now()}`,
        name: file.name,
        file,
        url,
        duration: dur,
        trimStart: 0,
        trimEnd: dur,
        speed: 1.0,
        volume: 1.0,
        rotation: 0,
        flipH: false,
        flipV: false,
        filters: {
          brightness: 100,
          contrast: 100,
          saturation: 100,
          blur: 0,
          warmth: 0,
          exposure: 0,
        },
        effect: 'none',
        chromaKey: {
          enabled: false,
          color: '#00ff00',
          similarity: 45,
          smoothness: 20,
          bgType: 'color',
          bgColor: '#1e1b4b',
          bgGradient: '',
        },
      };
      setClip(newClip);
      setDuration(dur);
      setCurrentTime(0);
      setIsPlaying(false);
    };
  };

  // Split clip at playhead
  const handleSplitClip = () => {
    if (!clip) return;
    alert(`현재 재생 위치(${currentTime.toFixed(1)}s)를 기준으로 영상이 분할 마킹되었습니다.`);
    handleUpdateClip({
      trimStart: currentTime,
    });
  };

  // Apply Template Preset
  const handleApplyTemplate = (tpl: TemplatePreset) => {
    setAspectRatio(tpl.aspectRatio);
    if (clip) {
      handleUpdateClip({
        speed: tpl.speed,
        effect: tpl.filter,
      });
    }

    // Apply sample styled subtitles
    const newSubs: SubtitleTrack[] = tpl.sampleSubtitles.map((s, idx) => ({
      id: `sub_tpl_${idx}_${Date.now()}`,
      text: s.text,
      startTime: s.start,
      endTime: s.end,
      font: tpl.category === 'Shorts' ? 'Black Han Sans' : 'Pretendard',
      fontSize: 36,
      color: '#ffffff',
      strokeColor: '#ec4899',
      strokeWidth: 4,
      bgColor: 'rgba(0,0,0,0.75)',
      bgPadding: 16,
      hasBackground: true,
      posX: 50,
      posY: 80,
      animation: s.animation,
      textAlign: 'center',
    }));
    setSubtitles(newSubs);

    // Add preset sticker if available
    if (tpl.stickerPreset) {
      setStickers([
        {
          id: `stk_tpl_${Date.now()}`,
          name: tpl.stickerPreset.name,
          type: 'emoji',
          content: tpl.stickerPreset.content,
          posX: 85,
          posY: 18,
          scale: 1.3,
          rotation: 0,
          startTime: 0,
          endTime: duration,
          animation: 'pulse',
        },
      ]);
    }

    alert(`'${tpl.name}' 템플릿이 성공적으로 적용되었습니다! 🎉`);
  };

  // Project JSON export & import
  const handleExportProjectJson = () => {
    if (!clip) return;
    const projectData: DVEProjectData = {
      version: '1.0.0',
      title: clip.name,
      updatedAt: Date.now(),
      aspectRatio,
      clips: [clip],
      subtitles,
      audioTracks,
      stickers,
    };
    const jsonStr = JSON.stringify(projectData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Dotori_Project_${Date.now()}.dve`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProjectJson = (data: DVEProjectData) => {
    if (data.clips && data.clips.length > 0) {
      setAspectRatio(data.aspectRatio || '9:16');
      setClip(data.clips[0]);
      setDuration(data.clips[0].duration || 10);
      setSubtitles(data.subtitles || []);
      setAudioTracks(data.audioTracks || []);
      setStickers(data.stickers || []);
      alert('프로젝트를 성공적으로 불러왔습니다.');
    }
  };

  const handleResetProject = () => {
    localStorage.removeItem(STORAGE_KEY);
    handleLoadSampleDemo();
  };

  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.startsWith('video/') || /\.(mp4|mov|webm|avi|mkv)$/i.test(file.name))) {
      handleUploadVideo(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="flex flex-col min-h-screen bg-[#090a10] text-gray-100 selection:bg-pink-500 selection:text-white font-sans overflow-x-hidden relative"
    >
      {/* Drag & Drop Overlay */}
      {isDraggingFile && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md border-4 border-dashed border-pink-500 flex flex-col items-center justify-center pointer-events-none animate-in fade-in duration-100">
          <div className="w-20 h-20 rounded-3xl bg-pink-500/20 text-pink-400 flex items-center justify-center text-4xl mb-4 animate-bounce">
            📁
          </div>
          <h3 className="text-2xl font-black text-white mb-2">동영상 파일을 여기에 놓으세요!</h3>
          <p className="text-sm text-pink-300">.mp4, .mov, .webm 등 모든 비디오 파일이 즉시 로드됩니다.</p>
        </div>
      )}

      {/* 1. Global Header matching Dotori Tools family */}
      <Header
        theme={theme}
        onSelectTheme={setTheme}
        lang={lang}
        onSelectLanguage={handleSelectLanguage}
        isPhoneFrame={isPhoneFrame}
        setIsPhoneFrame={setIsPhoneFrame}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenQuickRecord={() => setIsQuickRecordOpen(true)}
        onLoadDemo={handleLoadSampleDemo}
        onUploadVideo={handleUploadVideo}
        onExportProjectJson={handleExportProjectJson}
        onImportProjectJson={handleImportProjectJson}
        onResetProject={handleResetProject}
        onOpenTermsNotice={() => setIsTermsModalOpen(true)}
      />

      {/* 2. Main Workspace Layout */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left / Center: Preview Canvas Area + Timeline */}
        <section
          className={`flex-1 flex flex-col justify-between items-center bg-[#0a0a0f] border-b lg:border-b-0 lg:border-r border-white/10 relative transition-all ${
            isPhoneFrame ? 'py-4 px-2 sm:px-6' : 'p-2 sm:p-4'
          }`}
        >
          {/* Canvas Wrapper */}
          <div className="w-full flex-1 flex items-center justify-center min-h-[360px] sm:min-h-[460px] relative">
            {isPhoneFrame ? (
              /* Phone Frame Mockup (Dotori Tools Signature feature) */
              <div className="relative w-[310px] sm:w-[350px] aspect-[9/19] rounded-[48px] p-3 bg-gradient-to-b from-[#2d2e3e] via-[#1a1b26] to-[#0d0e14] border-4 border-[#3a3b4e] shadow-2xl shadow-black/80 flex flex-col overflow-hidden">
                {/* Dynamic Island / Notch */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-30 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#111] mr-3" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1a3a60]" />
                </div>

                {/* Inner Phone Screen */}
                <div className="w-full h-full rounded-[38px] overflow-hidden bg-black relative flex items-center justify-center">
                  <VideoPlayerCanvas
                    clip={clip}
                    currentTime={currentTime}
                    isPlaying={isPlaying}
                    aspectRatio={aspectRatio}
                    subtitles={subtitles}
                    stickers={stickers}
                    selectedSubtitleId={selectedSubtitleId}
                    selectedStickerId={selectedStickerId}
                    onSelectSubtitle={setSelectedSubtitleId}
                    onSelectSticker={setSelectedStickerId}
                    onUpdateSubtitlePosition={(id, x, y) => {
                      setSubtitles((prev) => prev.map((s) => (s.id === id ? { ...s, posX: x, posY: y } : s)));
                    }}
                    onUpdateStickerPosition={(id, x, y) => {
                      setStickers((prev) => prev.map((st) => (st.id === id ? { ...st, posX: x, posY: y } : st)));
                    }}
                    onTogglePlay={handleTogglePlay}
                    videoRef={videoRef}
                    canvasRef={canvasRef}
                  />
                </div>
              </div>
            ) : (
              /* Studio Desktop Wide View */
              <div className="w-full h-full max-h-[64vh] flex items-center justify-center">
                <VideoPlayerCanvas
                  clip={clip}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  aspectRatio={aspectRatio}
                  subtitles={subtitles}
                  stickers={stickers}
                  selectedSubtitleId={selectedSubtitleId}
                  selectedStickerId={selectedStickerId}
                  onSelectSubtitle={setSelectedSubtitleId}
                  onSelectSticker={setSelectedStickerId}
                  onUpdateSubtitlePosition={(id, x, y) => {
                    setSubtitles((prev) => prev.map((s) => (s.id === id ? { ...s, posX: x, posY: y } : s)));
                  }}
                  onUpdateStickerPosition={(id, x, y) => {
                    setStickers((prev) => prev.map((st) => (st.id === id ? { ...st, posX: x, posY: y } : st)));
                  }}
                  onTogglePlay={handleTogglePlay}
                  videoRef={videoRef}
                  canvasRef={canvasRef}
                />
              </div>
            )}
          </div>

          {/* Timeline Bar (Integrated at bottom of preview area) */}
          <div className="w-full mt-2">
            <TimelineBar
              clip={clip}
              currentTime={currentTime}
              duration={duration}
              isPlaying={isPlaying}
              isLoop={isLoop}
              subtitles={subtitles}
              audioTracks={audioTracks}
              onTogglePlay={handleTogglePlay}
              onToggleLoop={() => setIsLoop(!isLoop)}
              onSeek={handleSeek}
              onSplitClip={handleSplitClip}
              onSetSpeed={(speed) => handleUpdateClip({ speed })}
            />
          </div>
        </section>

        {/* Right: Functional Tab Panels Sidebar */}
        <aside className="w-full lg:w-[420px] xl:w-[460px] bg-[#0e0f18] flex flex-col justify-between border-t lg:border-t-0 border-white/10 shrink-0">
          {/* Active Panel Content */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto max-h-[50vh] lg:max-h-[calc(100vh-140px)] custom-scrollbar">
            {activeTab === 'edit' && (
              <EditPanel
                clip={clip}
                aspectRatio={aspectRatio}
                duration={duration}
                onUpdateClip={handleUpdateClip}
                onSetAspectRatio={setAspectRatio}
                onUploadVideo={handleUploadVideo}
                onOpenQuickRecord={() => setIsQuickRecordOpen(true)}
              />
            )}

            {activeTab === 'filters' && (
              <FiltersPanel clip={clip} onUpdateClip={handleUpdateClip} />
            )}

            {activeTab === 'subtitles' && (
              <SubtitlesPanel
                subtitles={subtitles}
                currentTime={currentTime}
                duration={duration}
                selectedSubtitleId={selectedSubtitleId}
                onSelectSubtitle={setSelectedSubtitleId}
                onAddSubtitle={(sub) => setSubtitles((prev) => [...prev, sub])}
                onUpdateSubtitle={(id, up) =>
                  setSubtitles((prev) => prev.map((s) => (s.id === id ? { ...s, ...up } : s)))
                }
                onDeleteSubtitle={(id) =>
                  setSubtitles((prev) => prev.filter((s) => s.id !== id))
                }
                onSeek={handleSeek}
              />
            )}

            {activeTab === 'audio' && (
              <AudioPanel
                clip={clip}
                audioTracks={audioTracks}
                currentTime={currentTime}
                onUpdateClip={handleUpdateClip}
                onAddAudioTrack={(track) => setAudioTracks((prev) => [...prev, track])}
                onUpdateAudioTrack={(id, up) =>
                  setAudioTracks((prev) => prev.map((t) => (t.id === id ? { ...t, ...up } : t)))
                }
                onDeleteAudioTrack={(id) =>
                  setAudioTracks((prev) => prev.filter((t) => t.id !== id))
                }
              />
            )}

            {activeTab === 'templates' && (
              <TemplatesPanel onApplyTemplate={handleApplyTemplate} />
            )}

            {activeTab === 'stickers' && (
              <StickersPanel
                stickers={stickers}
                currentTime={currentTime}
                duration={duration}
                selectedStickerId={selectedStickerId}
                onSelectSticker={setSelectedStickerId}
                onAddSticker={(stk) => setStickers((prev) => [...prev, stk])}
                onUpdateSticker={(id, up) =>
                  setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, ...up } : s)))
                }
                onDeleteSticker={(id) =>
                  setStickers((prev) => prev.filter((s) => s.id !== id))
                }
              />
            )}

            {activeTab === 'chromakey' && (
              <ChromaKeyPanel clip={clip} onUpdateClip={handleUpdateClip} />
            )}

            {activeTab === 'export' && (
              <div className="p-4 space-y-4 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-pink-500/20 text-pink-400 flex items-center justify-center">
                  🎬
                </div>
                <h4 className="font-bold text-white text-base">SNS 최적화 비디오 렌더링</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  TikTok, Instagram Reels, YouTube Shorts 포맷에 맞춰 해상도와 자막 효과를 통합 렌더링합니다.
                </p>
                <button
                  onClick={() => setIsExportOpen(true)}
                  className="w-full py-3 bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-pink-500/25 transition cursor-pointer"
                >
                  내보내기 창 열기
                </button>
              </div>
            )}
          </div>

          {/* Navigation Bar at Bottom */}
          <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
        </aside>
      </main>

      {/* 3. Export Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        aspectRatio={aspectRatio}
        clip={clip}
        duration={duration}
        canvasRef={canvasRef}
        videoRef={videoRef}
      />

      {/* 4. Quick Camera Record Modal */}
      <QuickRecordModal
        isOpen={isQuickRecordOpen}
        onClose={() => setIsQuickRecordOpen(false)}
        onRecordedClip={(newClip) => {
          setClip(newClip);
          setDuration(newClip.duration);
          setCurrentTime(0);
          setIsPlaying(false);
        }}
      />

      {/* 5. Terms & Copyright Notice Modal (Mandatory on first launch / accessible via menu) */}
      <TermsNoticeModal
        isOpen={!hasAgreedTerms || isTermsModalOpen}
        isFirstLaunch={!hasAgreedTerms}
        onAgree={handleAgreeTerms}
        onClose={() => setIsTermsModalOpen(false)}
      />
    </div>
  );
}

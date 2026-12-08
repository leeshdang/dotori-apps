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

import React, { useState, useRef, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  TabType,
  RecorderSettings,
  CropConfig,
  PipConfig,
  RecordedItem,
  RecordingStats,
} from './types';
import { ScreenEngine } from './utils/screenEngine';
import { AudioMixerEngine } from './utils/audioMixer';
import {
  getAllRecordingsFromStorage,
  saveRecordingToStorage,
  deleteRecordingFromStorage,
  clearAllRecordingsFromStorage,
} from './utils/storage';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { RecorderStudio } from './components/RecorderStudio';
import { WebcamPipControl } from './components/WebcamPipControl';
import { MediaLibrary } from './components/MediaLibrary';
import { SettingsModal } from './components/SettingsModal';
import { LegalNoticeModal } from './components/LegalNoticeModal';
import { GifConverterModal } from './components/GifConverterModal';
import { AboutModal } from './components/AboutModal';
import { FloatingRecorderBar } from './components/FloatingRecorderBar';
import { FloatingPiPPortal } from './components/FloatingPiPPortal';
import { Language } from './i18n/translations';

export default function App() {

  const [theme, setTheme] = useState<'dotori' | 'fresh-white'>(() => {
    return localStorage.getItem('dotori_theme_user') === 'dotori' ? 'dotori' : 'fresh-white';
  });

  const handleSelectTheme = (nextTheme: 'dotori' | 'fresh-white') => {
    setTheme(nextTheme);
    try {
      localStorage.setItem('dotori_theme_user', nextTheme);
      localStorage.setItem('dotori_theme', nextTheme);
    } catch { }
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('theme-fresh-white', theme === 'fresh-white');
    try {
      localStorage.setItem('dotori_theme', theme);
    } catch { }
  }, [theme]);

  const isLight = theme === 'fresh-white';

  const [activeTab, setActiveTab] = useState<TabType>('record');
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('dotori_lang') as Language;
      if (saved && ['ko', 'en', 'ja', 'zh'].includes(saved)) return saved;
      const nav = navigator.language.toLowerCase();
      if (nav.startsWith('ko')) return 'ko';
      if (nav.startsWith('ja')) return 'ja';
      if (nav.startsWith('zh')) return 'zh';
      return 'en';
    } catch {
      return 'ko';
    }
  });

  const handleSelectLang = (lang: Language) => {
    setCurrentLang(lang);
    try {
      localStorage.setItem('dotori_lang', lang);
    } catch { }
  };
  const [isMobileView, setIsMobileView] = useState<boolean>(false);
  const [termsAgreed, setTermsAgreed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dotori_terms_agreed') === 'true';
    } catch {
      return true;
    }
  });

  // Core Settings
  const [settings, setSettings] = useState<RecorderSettings>({
    resolution: '4k',
    fps: 60,
    bitrateMbps: 25, // ⚡ Default 25Mbps provides crisp 4K/60fps quality with zero GPU/CPU lag on YouTube!
    codec: 'video/mp4;codecs=avc1.4d002a',
    audioMode: 'system',
    audioBitrateKbps: 256,
    micVolume: 1.0,
    systemVolume: 1.0,
    countdownSeconds: 3,
    showTouchRipples: false,
    losslessMode: true,
    autoSaveToDevice: true,
  });

  // Crop Configuration
  const [cropConfig, setCropConfig] = useState<CropConfig>({
    enabled: false,
    x: 0,
    y: 0,
    width: 1,
    height: 1,
    preset: 'free',
  });

  // PIP Webcam Configuration
  const [pipConfig, setPipConfig] = useState<PipConfig>({
    enabled: false,
    shape: 'circle',
    position: 'top-right',
    customX: 80,
    customY: 10,
    size: 240,
    mirror: true,
    filter: 'none',
    chromaKey: {
      enabled: false,
      color: '#00FF00',
      tolerance: 35,
      smoothness: 15,
      spillReduction: 30,
    },
    opacity: 1,
  });

  // Recordings
  const [recordedItems, setRecordedItems] = useState<RecordedItem[]>([]);
  const [stats, setStats] = useState<RecordingStats>({
    elapsedSeconds: 0,
    estimatedBytes: 0,
    actualFps: 60,
    droppedFrames: 0,
    audioLevel: 0,
  });

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [hasScreenStream, setHasScreenStream] = useState(false);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [captureExcluded, setCaptureExcluded] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  // Quick GIF State
  const [isProcessingGif, setIsProcessingGif] = useState(false);
  const [gifProgress, setGifProgress] = useState(0);

  // Modals
  const [convertingGifItem, setConvertingGifItem] = useState<RecordedItem | null>(null);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);

  const engineRef = useRef<ScreenEngine | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize Engine
  useEffect(() => {
    engineRef.current = new ScreenEngine();

    // Load initial recordings
    getAllRecordingsFromStorage()
      .then((items) => setRecordedItems(items))
      .catch((err) => console.warn('Could not load stored recordings:', err));

    return () => {
      try {
        (window as any).dotoriNative?.setExcludeFromCapture?.(false);
      } catch { }
      if (engineRef.current) {
        engineRef.current.dispose();
      }
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
    };
  }, []);

  // Electron auto-select screen stream on launch
  useEffect(() => {
    const isElectron = typeof window !== 'undefined' && Boolean((window as any).process?.type);
    if (isElectron && !hasScreenStream) {
      handleSelectScreen().catch(() => { });
    }
  }, []);

  // Update Stats Loop
  useEffect(() => {
    if (isRecording) {
      statsIntervalRef.current = setInterval(() => {
        if (engineRef.current) {
          setStats(engineRef.current.getStats());
        }
      }, 300);
    } else {
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
    }
    return () => {
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
    };
  }, [isRecording]);

  // Touch ripples listener
  useEffect(() => {
    if (!settings.showTouchRipples) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (engineRef.current) {
        engineRef.current.addTouchRipple(e.clientX, e.clientY);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [settings.showTouchRipples]);

  const applyCaptureExclusion = async (stream: MediaStream | null) => {
    if (!stream) return;
    try {
      const res = await (window as any).dotoriNative?.setExcludeFromCapture?.(true);
      setCaptureExcluded(Boolean(res?.excluded));
    } catch {
      setCaptureExcluded(false);
    }
    const videoTrack = stream.getVideoTracks?.()[0];
    if (videoTrack) {
      videoTrack.addEventListener(
        'ended',
        () => {
          setScreenStream(null);
          setHasScreenStream(false);
          setCaptureExcluded(false);
          setIsRecording(false);
          setIsPaused(false);
          try {
            (window as any).dotoriNative?.setExcludeFromCapture?.(false);
          } catch { }
        },
        { once: true }
      );
    }
  };

  // Screen selection
  const handleSelectScreen = async () => {
    if (!engineRef.current) return;
    try {
      await engineRef.current.startScreenCapture(settings);
      const stream = engineRef.current.getScreenStream();
      setScreenStream(stream);
      setHasScreenStream(true);
      await applyCaptureExclusion(stream);
    } catch (err) {
      console.warn('Screen capture cancelled or failed:', err);
    }
  };

  // Open Always-On-Top Mini PiP Controller (Over YouTube or other apps)
  const handleOpenPiPWindow = async () => {
    try {
      if (!hasScreenStream && engineRef.current) {
        await handleSelectScreen();
      }

      if ('documentPictureInPicture' in window) {
        const pipWin = await (window as any).documentPictureInPicture.requestWindow({
          width: 360,
          height: 280,
        });

        // Copy styles to PiP window
        [...document.styleSheets].forEach((styleSheet) => {
          try {
            const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
            const style = pipWin.document.createElement('style');
            style.textContent = cssRules;
            pipWin.document.head.appendChild(style);
          } catch (e) {
            const link = pipWin.document.createElement('link');
            if (styleSheet.href) {
              link.rel = 'stylesheet';
              link.href = styleSheet.href;
              pipWin.document.head.appendChild(link);
            }
          }
        });

        pipWin.document.body.className = 'bg-[#090a10] text-white p-2 font-sans select-none overflow-hidden m-0';
        setPipWindow(pipWin);

        pipWin.addEventListener('pagehide', () => {
          setPipWindow(null);
        });
      } else {
        const popup = window.open('', 'dsr_floating', 'width=360,height=280,menubar=no,toolbar=no,location=no,status=no');
        if (popup) {
          popup.document.body.className = 'bg-[#090a10] text-white p-2 font-sans select-none overflow-hidden m-0';
          setPipWindow(popup);
          popup.addEventListener('pagehide', () => setPipWindow(null));
        }
      }
    } catch (err) {
      console.error('Failed to open PiP window:', err);
      alert('항상 위 플로팅 창을 열 수 없습니다. 브라우저 설정을 확인해주세요.');
    }
  };

  // Toggle Camera PIP
  const handleToggleCamera = async () => {
    if (!engineRef.current) return;
    if (cameraActive) {
      engineRef.current.stopCamera();
      setCameraActive(false);
      setPipConfig((prev) => ({ ...prev, enabled: false }));
    } else {
      const updated = { ...pipConfig, enabled: true };
      setPipConfig(updated);
      await engineRef.current.startCamera(updated);
      setCameraActive(true);
    }
  };

  // Start Recording with Countdown
  const handleStartRecording = async () => {
    if (!engineRef.current) return;

    try {
      if (!hasScreenStream) {
        await engineRef.current.startScreenCapture(settings);
        const stream = engineRef.current.getScreenStream();
        setScreenStream(stream);
        setHasScreenStream(true);
        await applyCaptureExclusion(stream);
      } else {
        try {
          const res = await (window as any).dotoriNative?.setExcludeFromCapture?.(true);
          setCaptureExcluded(Boolean(res?.excluded));
        } catch { }
      }

      if (settings.countdownSeconds > 0) {
        setCountdown(settings.countdownSeconds);
        AudioMixerEngine.playBeep('countdown');

        let remaining = settings.countdownSeconds;
        countdownIntervalRef.current = setInterval(async () => {
          remaining -= 1;
          if (remaining > 0) {
            setCountdown(remaining);
            AudioMixerEngine.playBeep('countdown');
          } else {
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
            setCountdown(0);
            await engineRef.current?.startRecording(settings, cropConfig, pipConfig);
            setIsRecording(true);
            setIsPaused(false);
          }
        }, 1000);
      } else {
        await engineRef.current.startRecording(settings, cropConfig, pipConfig);
        setIsRecording(true);
        setIsPaused(false);
      }
    } catch (err) {
      console.error('Failed to start recording:', err);
      alert('화면 녹화 시작에 실패했습니다. 화면 공유 권한을 확인해주세요.');
    }
  };

  // Pause or Resume
  const handlePauseResume = () => {
    if (!engineRef.current) return;
    if (isPaused) {
      engineRef.current.resume();
      setIsPaused(false);
    } else {
      engineRef.current.pause();
      setIsPaused(true);
    }
  };

  // Stop Recording
  const handleStopRecording = async () => {
    if (!engineRef.current) return;
    try {
      const recordedItem = await engineRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      try {
        await (window as any).dotoriNative?.setExcludeFromCapture?.(false);
      } catch { }
      setCaptureExcluded(false);

      if (recordedItem) {
        await saveRecordingToStorage(recordedItem);
        setRecordedItems((prev) => [recordedItem, ...prev]);

        // Celebration confetti
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
        });

        // Switch to library tab to show result
        setActiveTab('library');
      }
    } catch (err) {
      console.error('Failed to stop recording:', err);
    }
  };

  // 3-Second Quick GIF Mode
  const handleCaptureQuickGif = async () => {
    if (!engineRef.current) return;

    try {
      setIsProcessingGif(true);
      setGifProgress(0);

      // Ensure capture is ready
      if (!hasScreenStream) {
        await engineRef.current.startScreenCapture(settings);
        const stream = engineRef.current.getScreenStream();
        setScreenStream(stream);
        setHasScreenStream(true);
        await applyCaptureExclusion(stream);
      }

      // Start compositor loop if not yet recording
      if (!isRecording) {
        await engineRef.current.startRecording(settings, cropConfig, pipConfig);
      }

      const gifItem = await engineRef.current.captureQuick3SecGif((prog) => {
        setGifProgress(prog);
      });

      // Stop recorder if it was started solely for this gif
      if (!isRecording) {
        await engineRef.current.stop();
        try {
          await (window as any).dotoriNative?.setExcludeFromCapture?.(false);
        } catch { }
        setCaptureExcluded(false);
      }

      await saveRecordingToStorage(gifItem);
      setRecordedItems((prev) => [gifItem, ...prev]);

      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
      });

      // Open GIF modal to preview
      setConvertingGifItem(gifItem);
    } catch (err) {
      console.error('Failed to capture quick GIF:', err);
      alert('3초 움짤 캡처 중 오류가 발생했습니다.');
    } finally {
      setIsProcessingGif(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    await deleteRecordingFromStorage(id);
    setRecordedItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleClearAll = async () => {
    if (confirm('저장된 모든 녹화 파일 및 GIF를 삭제하시겠습니까?')) {
      await clearAllRecordingsFromStorage();
      setRecordedItems([]);
    }
  };

  return (
    <div
      className={`h-screen flex flex-col font-sans selection:bg-pink-500 selection:text-white transition-all overflow-hidden ${isLight ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#090a10] text-gray-100'
        } ${isMobileView
          ? isLight
            ? 'p-3 sm:p-6 items-center justify-center bg-slate-100'
            : 'p-3 sm:p-6 items-center justify-center bg-radial from-[#151726] to-[#090a10]'
          : ''
        }`}
    >
      <div
        className={`flex flex-col flex-1 h-full w-full overflow-hidden ${isMobileView
            ? `max-w-[430px] h-[90vh] max-h-[880px] rounded-[48px] border-4 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] relative ring-1 ${isLight
              ? 'border-slate-300 bg-[#F8FAFC] ring-slate-200'
              : 'border-gray-700/80 bg-[#090a10] ring-white/15'
            }`
            : ''
          }`}
      >
        {/* Notch simulation in mobile view */}
        {isMobileView && (
          <div className={`w-full h-5 flex items-center justify-center pt-1 z-40 shrink-0 ${isLight ? 'bg-[#F8FAFC]' : 'bg-[#090a10]'}`}>
            <div className={`w-24 h-3.5 rounded-full border ${isLight ? 'bg-slate-800 border-slate-300' : 'bg-black border-white/10'}`} />
          </div>
        )}

        {/* Header matching Dotori tools family */}
        <Header
          theme={theme}
          onSelectTheme={handleSelectTheme}
          onOpenAbout={() => setShowAboutModal(true)}
          onOpenLegal={() => setShowLegalModal(true)}
          recordedCount={recordedItems.length}
          isMobileView={isMobileView}
          onToggleMobileView={() => setIsMobileView(!isMobileView)}
          currentLang={currentLang}
          onSelectLang={handleSelectLang}
        />

        {/* Main Content Area */}
        <main className="flex-1 pb-16 overflow-y-auto custom-scrollbar">
          {activeTab === 'record' && (
            <RecorderStudio
              theme={theme}
              captureExcluded={captureExcluded}
              settings={settings}
              cropConfig={cropConfig}
              pipConfig={pipConfig}
              stats={stats}
              isRecording={isRecording}
              isPaused={isPaused}
              countdown={countdown}
              hasScreenStream={hasScreenStream}
              screenStream={screenStream}
              onStartRecording={handleStartRecording}
              onPauseResume={handlePauseResume}
              onStopRecording={handleStopRecording}
              onCaptureQuickGif={handleCaptureQuickGif}
              onSelectScreen={handleSelectScreen}
              onUpdateSettings={setSettings}
              onUpdateCrop={setCropConfig}
              setActiveTab={setActiveTab}
              isProcessingGif={isProcessingGif}
              gifProgress={gifProgress}
            />
          )}

          {activeTab === 'pip' && (
            <WebcamPipControl
              pipConfig={pipConfig}
              onUpdatePip={setPipConfig}
              onToggleCamera={handleToggleCamera}
              cameraActive={cameraActive}
            />
          )}

          {activeTab === 'library' && (
            <MediaLibrary
              items={recordedItems}
              onDeleteItem={handleDeleteItem}
              onClearAll={handleClearAll}
              onOpenGifConverter={(item) => setConvertingGifItem(item)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsModal
              settings={settings}
              onUpdateSettings={setSettings}
              onOpenLegal={() => setShowLegalModal(true)}
            />
          )}

          {activeTab === 'legal' && (
            <LegalNoticeModal isModal={false} />
          )}
        </main>

        {/* Floating Action / Recording bar */}
        <FloatingRecorderBar
          isRecording={isRecording}
          isPaused={isPaused}
          elapsedSeconds={stats.elapsedSeconds}
          actualFps={stats.actualFps}
          onPauseResume={handlePauseResume}
          onStop={handleStopRecording}
          onQuickGif={handleCaptureQuickGif}
          isProcessingGif={isProcessingGif}
        />

        {/* Bottom Navigation matching Dotori Family look */}
        <Navigation
          theme={theme}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isRecording={isRecording}
        />
      </div>

      {/* Always-On-Top Mini PiP Floating Window Portal (Over YouTube / Other Apps) */}
      {pipWindow && (
        <FloatingPiPPortal
          pipWindow={pipWindow}
          isRecording={isRecording}
          isPaused={isPaused}
          elapsedSeconds={stats.elapsedSeconds}
          actualFps={stats.actualFps}
          screenStream={screenStream}
          cropConfig={cropConfig}
          onUpdateCrop={setCropConfig}
          onStart={handleStartRecording}
          onPauseResume={handlePauseResume}
          onStop={handleStopRecording}
          onQuickGif={handleCaptureQuickGif}
          onClose={() => {
            pipWindow.close();
            setPipWindow(null);
          }}
        />
      )}

      {/* GIF Converter Modal */}
      {convertingGifItem && (
        <GifConverterModal
          videoItem={convertingGifItem}
          onClose={() => setConvertingGifItem(null)}
          onSaveNewGif={(newGif) => setRecordedItems((prev) => [newGif, ...prev])}
        />
      )}

      {/* Legal & Patent Modal */}
      {showLegalModal && (
        <LegalNoticeModal isModal={true} onClose={() => setShowLegalModal(false)} />
      )}

      {/* About Modal */}
      {showAboutModal && (
        <AboutModal
          onClose={() => setShowAboutModal(false)}
          onOpenLegal={() => {
            setShowAboutModal(false);
            setShowLegalModal(true);
          }}
        />
      )}

      {/* First-launch Mandatory Agreement Modal */}
      {!termsAgreed && (
        <LegalNoticeModal
          isModal={true}
          isFirstLaunch={true}
          currentLang={currentLang}
          onSelectLang={handleSelectLang}
          onAgree={() => setTermsAgreed(true)}
        />
      )}
    </div>
  );
}

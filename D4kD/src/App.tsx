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

import { translations, Language } from './i18n/translations';
import { useState, useRef, useEffect } from 'react';
import { Play, Square, Download, Trash2, ListMusic, Volume2, Info, FileAudio, HelpCircle, ExternalLink, Sparkles, Link, ToggleLeft, ToggleRight, Radio, Loader2, Film, Menu, X, Palette, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RecordedTrack {
  id: string;
  title: string;
  url: string;
  blob?: Blob;
  duration: number; // in seconds
  savedPath?: string; // 자동 저장된 파일 전체 경로
  saveError?: boolean;
  timestamp: number;
  mode: 'system' | 'link';
  ext?: string; // 서버가 알려준 실제 파일 확장자 (링크 모드)
  isVideo?: boolean;
}

const USAGE_NOTICE = "본인이 저작권을 보유했거나 다운로드가 허용된 콘텐츠에만 사용하세요.\n\n저작권자의 허락 없는 다운로드는 저작권법 및 YouTube 서비스 약관에 위배될 수 있으며, 모든 책임은 사용자에게 있습니다.";

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('dotori_lang') as Language;
    return saved && ['ko', 'en', 'ja', 'zh'].includes(saved) ? saved : 'ko';
  });
  
  const t = translations[lang] || translations.ko;
  const [isRecording, setIsRecording] = useState(false);
  const [recordedTracks, setRecordedTracks] = useState<RecordedTrack[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [captureMode, setCaptureMode] = useState<'system' | 'link'>('link');
  const [linkUrl, setLinkUrl] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [saveDir, setSaveDir] = useState('');
  const [accepted, setAccepted] = useState<boolean>(() => {
    return localStorage.getItem('dotori_terms_agreed') === 'true';
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  // Dotori Global Theme State (도토리 테마 vs Fresh white)
  type DotoriTheme = 'dotori' | 'fresh-white';
  const [theme, setTheme] = useState<DotoriTheme>(() => {
    const saved = localStorage.getItem('dotori_theme') || localStorage.getItem('dotori_theme_user');
    return saved === 'dotori' ? 'dotori' : 'fresh-white';
  });
  const isWhite = theme === 'fresh-white';

  const handleSelectTheme = (newTheme: DotoriTheme) => {
    setTheme(newTheme);
    localStorage.setItem('dotori_theme', newTheme);
    localStorage.setItem('dotori_theme_user', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    if (newTheme === 'fresh-white') {
      document.body.classList.add('theme-fresh-white');
    } else {
      document.body.classList.remove('theme-fresh-white');
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'fresh-white') {
      document.body.classList.add('theme-fresh-white');
    } else {
      document.body.classList.remove('theme-fresh-white');
    }
  }, [theme]);

  const menuRef = useRef<HTMLDivElement | null>(null);
  
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement | null>(null);
  const LANGUAGES: { code: Language; label: string; flag: string; nativeName: string }[] = [
    { code: 'ko', label: '한국어', flag: '🇰🇷', nativeName: '한국어' },
    { code: 'en', label: 'English', flag: '🇺🇸', nativeName: 'English' },
    { code: 'ja', label: '日本語', flag: '🇯🇵', nativeName: '日本語' },
    { code: 'zh', label: '中文', flag: '🇨🇳', nativeName: '简体中文' },
  ];
  const currentLangObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const handleSelectLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('dotori_lang', newLang);
  };
  useEffect(() => {
    const handleLangOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleLangOutside);
    return () => document.removeEventListener('mousedown', handleLangOutside);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!accepted) return;
    const native = (window as any).dotoriNative;
    if (native?.getD4kDSaveDir) {
      native.getD4kDSaveDir()
        .then((d: any) => setSaveDir(d?.dir || ''))
        .catch(() => { /* ignore */ });
      return;
    }
    fetch('/api/save-dir')
      .then(r => r.json())
      .then(d => setSaveDir(d.dir || ''))
      .catch(() => { /* 폴더 경로를 못 가져와도 앱은 계속 동작 */ });
  }, [accepted]);
  const [isInIframe, setIsInIframe] = useState(true);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingTimeRef = useRef(0);
  const captureModeRef = useRef<'system' | 'link'>('link');
  const trackCounterRef = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Detect if running inside an iframe
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startVisualizer = (stream: MediaStream) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      analyser.fftSize = 256;
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        if (!canvasRef.current || !analyserRef.current) return;
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;

        animationFrameRef.current = requestAnimationFrame(draw);
        analyserRef.current.getByteFrequencyData(dataArray);

        ctx.clearRect(0, 0, width, height);

        const barWidth = (width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * height * 0.8;
          
          const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          if (captureMode === 'system') {
            gradient.addColorStop(0, '#6366f1');
            gradient.addColorStop(1, '#a855f7');
          } else {
            gradient.addColorStop(0, '#ec4899');
            gradient.addColorStop(1, '#f43f5e');
          }

          ctx.fillStyle = gradient;
          ctx.fillRect(x, height - barHeight, barWidth - 2, barHeight);

          x += barWidth;
        }
      };

      draw();
    } catch (e) {
      console.error('Failed to initialize visualizer', e);
    }
  };

  const stopVisualizer = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
  };

  const startCapture = async () => {
    try {
      setError(null);
      let audioStream: MediaStream;

      if (captureMode === 'system') {
        if (!navigator.mediaDevices.getDisplayMedia) {
          throw new Error(
            '이 브라우저는 시스템/탭 오디오 캡처를 지원하지 않습니다. (PC 크롬/사파리/엣지 권장)'
          );
        }

        // System audio capture
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          }
        });

        const audioTracks = displayStream.getAudioTracks();
        if (audioTracks.length === 0) {
          displayStream.getTracks().forEach(track => track.stop());
          throw new Error('시스템 오디오 스트림이 선택되지 않았습니다. 팝업 하단의 "오디오 공유"를 꼭 체크해 주세요.');
        }

        audioStream = new MediaStream(audioTracks);
        streamRef.current = displayStream;
      } else {
        // High quality microphone capture (perfect for mobile speakers)
        audioStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          }
        });
        streamRef.current = audioStream;
      }

      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(audioStream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      });

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        const duration = recordingTimeRef.current;
        trackCounterRef.current += 1;
        const newTrack: RecordedTrack = {
          id: Math.random().toString(36).substring(2, 9),
          title: `Captured Track #${trackCounterRef.current} (${captureModeRef.current === 'system' ? '디지털' : '마이크'})`,
          url: audioUrl,
          blob: audioBlob,
          duration,
          timestamp: Date.now(),
          mode: captureModeRef.current
        };

        setRecordedTracks(prev => [newTrack, ...prev]);

        // 별도 저장 버튼 없이 녹음이 끝나면 즉시 폴더에 파일로 저장
        const capExt = mediaRecorder.mimeType.includes('mp4') ? 'mp4' : 'webm';
        const native = (window as any).dotoriNative;
        if (native?.saveD4kDCapture) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const dataUrl = String(reader.result || '');
            const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
            native.saveD4kDCapture({ base64, ext: capExt, title: newTrack.title })
              .then((data: any) => setRecordedTracks(prev => prev.map(t => t.id === newTrack.id ? { ...t, savedPath: data.path, url: data.mediaUrl || t.url, ext: capExt } : t)))
              .catch(() => setRecordedTracks(prev => prev.map(t => t.id === newTrack.id ? { ...t, saveError: true } : t)));
          };
          reader.readAsDataURL(audioBlob);
        } else {
          fetch(`/api/save-capture?ext=${capExt}&title=${encodeURIComponent(newTrack.title)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/octet-stream' },
            body: audioBlob
          })
            .then(r => r.ok ? r.json() : Promise.reject(new Error('save failed')))
            .then(data => setRecordedTracks(prev => prev.map(t => t.id === newTrack.id ? { ...t, savedPath: data.path, ext: capExt } : t)))
            .catch(() => setRecordedTracks(prev => prev.map(t => t.id === newTrack.id ? { ...t, saveError: true } : t)));
        }
        
        // Clean up tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
        stopVisualizer();
        setIsRecording(false);
        recordingTimeRef.current = 0;
        setRecordingTime(0);
      };

      captureModeRef.current = captureMode;
      mediaRecorder.start(1000);
      setIsRecording(true);
      startVisualizer(audioStream);

      recordingTimeRef.current = 0;
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        recordingTimeRef.current += 1;
        setRecordingTime(recordingTimeRef.current);
      }, 1000);

    } catch (err: any) {
      console.error(err);
      if (err.name === 'NotAllowedError') {
        setError('권한 요청이 거부되었거나 취소되었습니다.');
      } else {
        setError(err.message || '오디오 캡처를 시작하지 못했습니다.');
      }
      setIsRecording(false);
    }
  };

  const handleLinkDownload = async (kind: 'audio' | 'video' = 'audio') => {
    if (!linkUrl.trim()) return;
    setIsDownloading(true);
    setError(null);
    
    try {
      const native = (window as any).dotoriNative;
      if (native?.downloadMediaNative) {
        const data = await native.downloadMediaNative({ url: linkUrl.trim(), kind });
        const newTrack: RecordedTrack = {
          id: Math.random().toString(36).substring(2, 9),
          title: data.title || '유튜브 추출 음원',
          url: data.mediaUrl || '',
          duration: 0,
          timestamp: Date.now(),
          mode: 'link',
          ext: data.ext || (kind === 'video' ? 'mp4' : 'm4a'),
          isVideo: kind === 'video',
          savedPath: data.savedPath || undefined,
          saveError: !data.savedPath
        };
        setRecordedTracks(prev => [newTrack, ...prev]);
        setLinkUrl('');
        return;
      }

      const res = await fetch('/api/download-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: linkUrl.trim(), kind })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error((data.error || '다운로드에 실패했습니다.') + (data.detail ? `\n${data.detail}` : ''));
      }

      const titleHeader = res.headers.get('X-Title');
      let title = '유튜브 추출 음원';
      try { if (titleHeader) title = decodeURIComponent(titleHeader); } catch { /* keep default */ }
      
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      
      const ext = res.headers.get('X-Ext') || (kind === 'video' ? 'mp4' : 'm4a');
      let savedPath = '';
      try { savedPath = decodeURIComponent(res.headers.get('X-Saved-Path') || ''); } catch { /* ignore */ }
      const newTrack: RecordedTrack = {
        id: Math.random().toString(36).substring(2, 9),
        title,
        url,
        blob,
        duration: 0,
        timestamp: Date.now(),
        mode: 'link',
        ext,
        isVideo: kind === 'video',
        savedPath: savedPath || undefined,
        saveError: !savedPath
      };

      setRecordedTracks(prev => [newTrack, ...prev]);
      setLinkUrl('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || '링크 다운로드 중 오류가 발생했습니다.');
    } finally {
      setIsDownloading(false);
    }
  };

  const stopCapture = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  const deleteTrack = (id: string) => {
    setRecordedTracks(prev => {
      const track = prev.find(t => t.id === id);
      if (track && track.url.startsWith('blob:')) {
        URL.revokeObjectURL(track.url);
      }
      return prev.filter(t => t.id !== id);
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };


  return (
    <div className="flex min-h-screen bg-[#0A0A0F] font-sans text-white overflow-hidden relative selection:bg-indigo-500/30">
      {!accepted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div role="dialog" aria-modal="true" className="max-w-md w-full bg-[#14141c] border border-white/10 rounded-3xl p-6 shadow-2xl">
            <h2 className="text-lg font-bold mb-3">이용 안내</h2>
            <p className="text-sm text-white/80 leading-relaxed whitespace-pre-line">{USAGE_NOTICE}</p>
            <button
              id="accept-notice-btn"
              autoFocus
              onClick={() => {
                localStorage.setItem('dotori_terms_agreed', 'true');
                setAccepted(true);
              }}
              className="mt-6 w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-sm hover:opacity-90 transition"
            >
              확인
            </button>
          </div>
        </div>
      )}
      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setShowAbout(false)}>
          <div className="max-w-xs w-full bg-[#14141c] border border-white/10 rounded-3xl p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold">Dotori 4k Downloader</h2>
            <p className="mt-2 text-sm text-white/60">버전 정보</p>
            <p className="mt-1 font-mono text-indigo-300">{__APP_VERSION__}</p>
            <button onClick={() => setShowAbout(false)} className="mt-5 w-full py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-sm font-semibold transition">닫기</button>
          </div>
        </div>
      )}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none" style={{ background: "radial-gradient(at 0% 0%, #4F46E5 0px, transparent 50%), radial-gradient(at 100% 0%, #7C3AED 0px, transparent 50%), radial-gradient(at 100% 100%, #DB2777 0px, transparent 50%), radial-gradient(at 0% 100%, #2563EB 0px, transparent 50%)" }}></div>
      
      <div className="flex-1 h-full flex flex-col z-10 relative overflow-y-auto">
        {/* Header */}
        <header className="relative z-30 flex flex-col sm:flex-row justify-between items-center p-6 md:p-8 shrink-0 gap-4 border-b border-white/5 bg-black/20 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="relative" ref={menuRef}>
              <button
                id="menu-btn"
                onClick={() => setMenuOpen(o => !o)}
                className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all"
                aria-label="메뉴"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              {menuOpen && (
                <div className="absolute left-0 mt-2 w-48 z-40 bg-[#14141c] border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-sm">
                  <a id="menu-dotoritools" href="https://dotoritools.com" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)} className="block px-4 py-3 hover:bg-white/10">Dotoritools.com</a>
                  <a id="menu-celebmypet" href="https://celebmypet.com" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)} className="block px-4 py-3 hover:bg-white/10">celebmypet.com</a>

                  <div className="px-3 py-2 bg-white/5 border-t border-b border-white/5 my-1">
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
                      <span className="font-semibold flex items-center gap-1.5 text-gray-300">
                        <Palette size={13} className="text-pink-400" />
                        테마 선택
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-black/20 rounded-lg">
                      <button
                        type="button"
                        onClick={() => handleSelectTheme('dotori')}
                        className={`px-1.5 py-1 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition ${
                          theme === 'dotori'
                            ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                            : 'text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        <Moon size={11} />
                        도토리
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectTheme('fresh-white')}
                        className={`px-1.5 py-1 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition ${
                          theme === 'fresh-white'
                            ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-sm'
                            : 'text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        <Sun size={11} />
                        화이트
                      </button>
                    </div>
                  </div>

                  <button id="menu-about" onClick={() => { setMenuOpen(false); setShowAbout(true); }} className="block w-full text-left px-4 py-3 hover:bg-white/10">About</button>
                </div>
              )}
            </div>
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              {!(typeof window !== 'undefined' && Boolean((window as any).dotoriNative)) && (
                <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${isWhite ? 'text-slate-900' : 'bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent'}`}>Dotori 4k Downloader</h1>
              )}
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-mono font-semibold ${isWhite ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'}`}>{__APP_VERSION__}</span>
            </div>
            <p className={`text-xs mt-1 ${isWhite ? 'text-slate-600 font-medium' : 'text-white/40'}`}>{t.subtitle}</p>
          </div>
          </div>
          <div className="flex items-center gap-3">
          {/* Language Selector (ko, en, ja, zh) */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-xs text-gray-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
              title="언어 변경 (Language)"
            >
              <span className="text-sm leading-none">{currentLangObj.flag}</span>
              <span className="font-semibold uppercase text-[11px] hidden sm:inline">{currentLangObj.code}</span>
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-32 z-50 bg-[#14141c]/95 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl py-1 text-xs divide-y divide-white/5">
                <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Select Language
                </div>
                <div className="py-1">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      onClick={() => {
                        handleSelectLang(item.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-left hover:bg-pink-500/15 transition cursor-pointer ${
                        lang === item.code ? "text-pink-400 font-bold bg-pink-500/10" : "text-gray-300"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="text-sm">{item.flag}</span>
                        <span>{item.nativeName}</span>
                      </span>
                      {lang === item.code && <span className="text-pink-400 text-[10px]">●</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
            <button 
              onClick={() => {
                alert(t.termsNotice);
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all border ${isWhite ? 'bg-pink-50 hover:bg-pink-100 border-pink-200 text-pink-700' : 'bg-pink-500/10 hover:bg-pink-500/20 border-pink-500/20 text-pink-300 hover:text-white'}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.termsTitle}</span>
            </button>
            {isInIframe && (
              <a 
                href={window.location.href} 
                target="_blank" 
                rel="noreferrer"
                className="px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all text-indigo-300 hover:text-white"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t.openNewWindow}</span>
              </a>
            )}
            <div className="px-5 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-3 text-xs sm:text-sm font-medium">
              <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 shadow-[0_0_8px_#f87171] animate-pulse' : 'bg-green-400 shadow-[0_0_8px_#4ade80]'}`}></span>
              <span>{isRecording ? t.statusRecording : t.statusReady}</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col lg:flex-row gap-6 lg:gap-8 p-6 md:p-8 items-stretch overflow-hidden w-full max-w-6xl mx-auto">
          
          {/* Controls Area */}
          <div className={`w-full lg:w-5/12 flex flex-col justify-between items-center p-6 sm:p-8 backdrop-blur-2xl rounded-[32px] border relative overflow-hidden shrink-0 min-h-[500px] ${isWhite ? 'bg-white/95 border-slate-200/90 shadow-xl shadow-slate-200/60 text-slate-900' : 'bg-white/5 border-white/10'}`}>
            <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none"></div>
            
            {/* Mode Switcher */}
            <div className="w-full z-10">
              <p className={`text-xs font-semibold uppercase tracking-wider mb-3 text-center sm:text-left ${isWhite ? 'text-slate-600' : 'text-white/50'}`}>{t.selectMode}</p>
              <div className={`grid grid-cols-2 gap-2 p-1 rounded-2xl border ${isWhite ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/5'}`}>
                <button
                  onClick={() => { if (!isRecording && !isDownloading) setCaptureMode('link'); }}
                  disabled={isRecording || isDownloading}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    captureMode === 'link' 
                      ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/20' 
                      : (isWhite ? 'text-slate-700 hover:text-slate-900 hover:bg-white disabled:opacity-50' : 'text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-50')
                  }`}
                >
                  <Link className="w-4 h-4" />
                  <span>{t.linkMode}</span>
                </button>
                <button
                  onClick={() => { if (!isRecording && !isDownloading) setCaptureMode('system'); }}
                  disabled={isRecording || isDownloading}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    captureMode === 'system' 
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20' 
                      : (isWhite ? 'text-slate-700 hover:text-slate-900 hover:bg-white disabled:opacity-50' : 'text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-50')
                  }`}
                  title="PC 브라우저 전용"
                >
                  <Radio className="w-4 h-4" />
                  <span>{t.systemMode}</span>
                </button>
              </div>
            </div>

            {/* Instruction Warning Card */}
            <div className="w-full z-10 my-4">
              <AnimatePresence mode="wait">
                {captureMode === 'system' ? (
                  <motion.div 
                    key="system-info"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className={`p-4 rounded-2xl border text-[11px] sm:text-xs ${isWhite ? 'bg-indigo-50 border-indigo-200 text-slate-700' : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-200'}`}
                  >
                    <div className="flex gap-2 items-start">
                      <Info className={`w-4 h-4 shrink-0 mt-0.5 ${isWhite ? 'text-indigo-600' : 'text-indigo-400'}`} />
                      <div>
                        <span className={`font-semibold block mb-0.5 ${isWhite ? 'text-slate-900' : 'text-white'}`}>{t.systemInfoTitle}</span>
                        <p>{t.systemInfo1}</p>
                        <p className="mt-1">{t.systemInfo2}</p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="link-info"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className={`p-4 rounded-2xl border text-[11px] sm:text-xs ${isWhite ? 'bg-pink-50 border-pink-200 text-slate-700' : 'bg-pink-500/10 border-pink-500/20 text-pink-200'}`}
                  >
                    <div className="flex gap-2 items-start">
                      <Sparkles className={`w-4 h-4 shrink-0 mt-0.5 ${isWhite ? 'text-pink-600' : 'text-pink-400'}`} />
                      <div>
                        <span className={`font-semibold block mb-0.5 ${isWhite ? 'text-slate-900' : 'text-white'}`}>링크로 추출 모드 안내</span>
                        <p>1. 유튜브 등 오디오를 추출하고 싶은 미디어의 링크(URL)를 아래에 입력하세요.</p>
                        <p className="mt-1">2. <strong>[Audio 만 추출]</strong> 은 오디오 파일(M4A)만, <strong>[동영상 다운로드]</strong> 는 윈도 미디어 플레이어에서 바로 열리는 MP4(H.264) 영상으로 저장합니다.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Visualize and Button Area */}
            <div className="relative flex flex-col items-center justify-center my-4 w-full z-10 flex-1">
              {captureMode === 'system' ? (
                <>
                  <div className="h-16 w-full flex items-center justify-center mb-4">
                    {isRecording ? (
                      <canvas ref={canvasRef} className="w-full h-full max-w-xs" width={300} height={64} />
                    ) : (
                      <div className="flex items-center gap-1.5 text-white/20">
                        <Volume2 className="w-5 h-5 animate-pulse" />
                        <span className="text-[10px] font-mono tracking-widest uppercase">
                          DIGITAL STREAM DISCONNECTED
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={isRecording ? stopCapture : startCapture}
                    className={`w-36 h-36 rounded-full flex flex-col items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 active:scale-95 shrink-0 ${
                      isRecording 
                        ? 'bg-gradient-to-br from-red-500 to-pink-600 shadow-[0_0_50px_-10px_rgba(239,68,68,0.8)] text-white' 
                        : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-[0_0_50px_-10px_rgba(99,102,241,0.5)]'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="w-10 h-10 fill-white" />
                        <span className="text-xs font-semibold uppercase tracking-wider font-mono">{formatTime(recordingTime)}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-10 h-10 fill-white translate-x-0.5" />
                        <span className="text-[11px] font-semibold uppercase tracking-wider">Stream Capture</span>
                      </>
                    )}
                  </button>
                </>
              ) : (
                <div className="w-full max-w-sm flex flex-col gap-4 mt-auto mb-auto">
                  <div className="relative">
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      disabled={isDownloading}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleLinkDownload('audio');
                      }}
                      className={`w-full border rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/50 transition-all disabled:opacity-50 ${isWhite ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400' : 'bg-black/40 border-white/10 text-white placeholder-white/30'}`}
                    />
                    <Link className={`absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isWhite ? 'text-slate-400' : 'text-white/20'}`} />
                  </div>
                  
                  <button
                    onClick={() => handleLinkDownload('audio')}
                    disabled={isDownloading || !linkUrl.trim()}
                    className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wider transition-all shadow-lg ${
                      isDownloading || !linkUrl.trim()
                        ? (isWhite ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none border border-slate-300' : 'bg-white/5 text-white/30 cursor-not-allowed shadow-none border border-white/5')
                        : 'bg-gradient-to-r from-pink-500 to-rose-500 text-white hover:shadow-pink-500/25 border border-pink-500/20 transform hover:-translate-y-0.5'
                    }`}
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>처리하는 중...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        <span>Audio 만 추출</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleLinkDownload('video')}
                    disabled={isDownloading || !linkUrl.trim()}
                    className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wider transition-all shadow-lg ${
                      isDownloading || !linkUrl.trim()
                        ? (isWhite ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none border border-slate-300' : 'bg-white/5 text-white/30 cursor-not-allowed shadow-none border border-white/5')
                        : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-indigo-500/25 border border-indigo-500/20 transform hover:-translate-y-0.5'
                    }`}
                  >
                    <Film className="w-5 h-5" />
                    <span>동영상 다운로드</span>
                  </button>
                </div>
              )}
            </div>

            <div className="text-center z-10 w-full mt-2 min-h-[40px]">
              <h2 className="text-base font-semibold">
                {captureMode === 'system' 
                  ? (isRecording ? '시스템 사운드 스트림 캡처 중...' : '오디오 캐처 작동 준비 완료')
                  : (isDownloading ? '미디어 다운로드 및 처리 중... (동영상은 시간이 더 걸립니다)' : '링크를 입력하여 시작')}
              </h2>
              {error && (
                <div className="mt-2 text-left">
                  <p className={`text-xs px-4 py-2.5 rounded-xl block max-w-full break-all leading-relaxed border whitespace-pre-line ${isWhite ? 'text-red-700 bg-red-50 border-red-200' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>{error}</p>
                </div>
              )}
            </div>
          </div>

          {/* Captured Library Area */}
          <div className="flex-1 flex flex-col gap-5 min-w-0">
            <div className="flex flex-wrap justify-between items-end gap-2 px-2">
              <div className="flex items-center gap-2">
                <ListMusic className={`w-5 h-5 ${isWhite ? 'text-indigo-600' : 'text-indigo-400'}`} />
                <h3 className={`text-lg font-medium ${isWhite ? 'text-slate-900' : ''}`}>실시간 캡처된 음원 보관함</h3>
              </div>
              <p className={`px-2 text-[11px] break-all ${isWhite ? 'text-slate-600' : 'text-white/40'}`}>
                📁 저장 폴더: <span className={`font-mono ${isWhite ? 'text-indigo-700 font-semibold' : 'text-indigo-300'}`}>{saveDir || '...'}</span>
                <span className={isWhite ? 'text-slate-500' : 'text-white/30'}> (받자마자 자동 저장됩니다)</span>
              </p>
              {recordedTracks.length > 0 && (
                <button 
                  onClick={() => {
                    recordedTracks.forEach(t => { if (t.url.startsWith('blob:')) URL.revokeObjectURL(t.url); });
                    setRecordedTracks([]);
                  }} 
                  className={`text-xs font-semibold uppercase tracking-wider transition-colors ${isWhite ? 'text-indigo-600 hover:text-indigo-800' : 'text-indigo-400 hover:text-indigo-300'}`}
                >
                  전체 삭제
                </button>
              )}
            </div>
            
            <div className="flex-1 flex flex-col gap-3 overflow-y-auto pb-8 pr-2 custom-scrollbar max-h-[480px] lg:max-h-none">
              <AnimatePresence mode="popLayout">
                {recordedTracks.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`text-center p-12 border border-dashed rounded-[24px] flex flex-col items-center justify-center gap-3 my-auto min-h-[300px] ${isWhite ? 'bg-white/75 border-slate-300 text-slate-600' : 'border-white/10 text-white/30'}`}
                  >
                    <FileAudio className={`w-10 h-10 opacity-40 animate-bounce ${isWhite ? 'text-indigo-600' : 'text-indigo-400'}`} />
                    <div className="space-y-1">
                      <p className={`font-semibold text-sm ${isWhite ? 'text-slate-800' : 'text-white/60'}`}>보관함이 비어 있습니다</p>
                      <p className={`text-xs leading-relaxed max-w-xs mx-auto ${isWhite ? 'text-slate-500' : 'text-white/30'}`}>왼쪽의 [Stream Capture] 버튼을 클릭해 실시간으로 스트리밍 음악을 고음질 파일로 수집해 보세요!</p>
                    </div>
                  </motion.div>
                ) : (
                  recordedTracks.map((track) => (
                    <motion.div
                      key={track.id}
                      layout
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className={`p-4 backdrop-blur-xl rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${isWhite ? 'bg-white/95 border-slate-200 shadow-md shadow-slate-200/50 hover:bg-white' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className={`w-12 h-12 bg-gradient-to-tr ${track.mode === 'system' ? 'from-indigo-500 to-purple-600' : 'from-pink-500 to-rose-500'} rounded-xl flex-shrink-0 flex items-center justify-center shadow-inner`}>
                          {track.mode === 'system' ? <Radio className="w-5 h-5 text-white/90" /> : <Link className="w-5 h-5 text-white/90" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`font-semibold truncate w-full py-0.5 text-sm sm:text-base ${isWhite ? 'text-slate-900' : 'text-white'}`}
                            title={track.title}
                          >
                            {track.title}
                          </p>
                          <div className={`flex items-center gap-2 text-xs mt-1 ${isWhite ? 'text-slate-500' : 'text-white/40'}`}>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${isWhite ? 'bg-slate-100 text-slate-700' : 'bg-white/5 text-white/60'}`}>
                              {track.mode === 'system' ? '디지털 캡처' : (track.isVideo ? '동영상' : '링크 추출')}
                            </span>
                            <span>•</span>
                            {track.duration > 0 && (
                              <>
                                <span>{formatTime(track.duration)}</span>
                                <span>•</span>
                              </>
                            )}
                            <span>{new Date(track.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          {track.savedPath ? (
                            <p className={`mt-1 text-[11px] font-mono break-all ${isWhite ? 'text-emerald-700' : 'text-emerald-300/80'}`} title={track.savedPath}>
                              ✔ 저장됨: {track.savedPath}
                            </p>
                          ) : track.saveError ? (
                            <p className={`mt-1 text-[11px] ${isWhite ? 'text-red-600' : 'text-red-300/80'}`}>⚠ 자동 저장에 실패했습니다</p>
                          ) : (
                            <p className={`mt-1 text-[11px] ${isWhite ? 'text-slate-400' : 'text-white/30'}`}>저장 중...</p>
                          )}
                        </div>
                      </div>

                      <div className={`flex items-center justify-end gap-2 shrink-0 border-t pt-3 sm:pt-0 sm:border-0 ${isWhite ? 'border-slate-200' : 'border-white/5'}`}>
                        <audio src={track.url} id={`audio-${track.id}`} className="hidden" />
                        <button
                          onClick={() => {
                            const el = document.getElementById(`audio-${track.id}`) as HTMLAudioElement;
                            if (el) {
                              if (el.paused) {
                                // Pause any other playing audio elements
                                document.querySelectorAll('audio').forEach(audio => {
                                  if (audio !== el) audio.pause();
                                });
                                el.play();
                              } else {
                                el.pause();
                              }
                            }
                          }}
                          className={`px-3 py-2 rounded-xl border transition-all text-xs flex items-center gap-1.5 ${isWhite ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-900 font-semibold' : 'bg-white/5 border-white/10 hover:bg-white/20 text-white'}`}
                          title="미리듣기"
                        >
                          <Play className={`w-3.5 h-3.5 ${isWhite ? 'fill-slate-900' : 'fill-white'}`} />
                          <span>재생</span>
                        </button>
                        <button
                          onClick={() => deleteTrack(track.id)}
                          className={`p-2 rounded-xl border transition-all ${isWhite ? 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200' : 'bg-white/5 border-white/10 hover:bg-red-500/20 hover:text-red-400'}`}
                          title="삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}



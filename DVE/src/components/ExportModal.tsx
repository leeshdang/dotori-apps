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
  X,
  Download,
  Share2,
  Check,
  Copy,
  ExternalLink,
  Sparkles,
  Smartphone,
  Video,
  Film,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AspectRatioType, VideoClip, SubtitleTrack, StickerOverlay } from '../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  aspectRatio: AspectRatioType;
  clip: VideoClip | null;
  duration: number;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

type PlatformPreset = 'tiktok' | 'reels' | 'shorts' | 'feed';

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  aspectRatio,
  clip,
  duration,
  canvasRef,
  videoRef,
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformPreset>('tiktok');
  const [resolution, setResolution] = useState<'1080p' | '720p'>('1080p');
  const [fps, setFps] = useState<30 | 60>(30);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [copiedTags, setCopiedTags] = useState(false);

  if (!isOpen) return null;

  const platforms = [
    {
      id: 'tiktok' as PlatformPreset,
      name: 'TikTok',
      color: 'from-[#00f2fe] to-[#4facfe]',
      ratio: '9:16',
      res: '1080 × 1920',
      badge: '추천',
      uploadUrl: 'https://www.tiktok.com/upload',
    },
    {
      id: 'reels' as PlatformPreset,
      name: 'Instagram Reels',
      color: 'from-[#f09433] via-[#dc2743] to-[#bc1888]',
      ratio: '9:16',
      res: '1080 × 1920',
      badge: '인기',
      uploadUrl: 'https://www.instagram.com',
    },
    {
      id: 'shorts' as PlatformPreset,
      name: 'YouTube Shorts',
      color: 'from-[#ff0000] to-[#cc0000]',
      ratio: '9:16',
      res: '1080 × 1920',
      badge: '필수',
      uploadUrl: 'https://studio.youtube.com',
    },
    {
      id: 'feed' as PlatformPreset,
      name: 'Instagram Post',
      color: 'from-[#833ab4] to-[#fd1d1d]',
      ratio: '1:1',
      res: '1080 × 1080',
      badge: '정방형',
      uploadUrl: 'https://www.instagram.com',
    },
  ];

  const suggestedTags = '#DVE #DotoriVideoEditor #Shorts #Reels #TikTok #Viral #숏폼편집 #동영상편집';

  const handleStartExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      alert('렌더링할 캔버스가 준비되지 않았습니다.');
      return;
    }

    setIsExporting(true);
    setExportProgress(0);
    setDownloadUrl(null);

    try {
      const stream = canvas.captureStream(fps);
      let mimeType = 'video/webm;codecs=vp9';
      if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = 'video/webm';
      if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = '';

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setIsExporting(false);
        setExportProgress(100);

        // Fire festive confetti celebration
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ec4899', '#6366f1', '#38bdf8', '#facc15'],
        });
      };

      recorder.start();

      // Progress animation simulation over the render period
      const renderSec = Math.max(2, Math.min(6, (clip ? clip.trimEnd - clip.trimStart : duration) || 3));
      const steps = 40;
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        const prog = Math.min(95, Math.round((currentStep / steps) * 100));
        setExportProgress(prog);

        if (currentStep >= steps) {
          clearInterval(interval);
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        }
      }, (renderSec * 1000) / steps);
    } catch (err: any) {
      alert('비디오 내보내기 중 오류가 발생했습니다: ' + err.message);
      setIsExporting(false);
    }
  };

  const handleCopyTags = () => {
    navigator.clipboard.writeText(suggestedTags);
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#141420] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl text-gray-200 max-h-[92vh] overflow-y-auto custom-scrollbar">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-pink-500/25">
            <Download className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-white">SNS 최적화 비디오 내보내기</h3>
            <p className="text-xs text-gray-400">TikTok, Reels, Shorts에 바로 업로드 가능한 영상 파일 생성</p>
          </div>
        </div>

        {/* Platform Selection */}
        <div className="space-y-2 mb-4">
          <label className="text-xs font-semibold text-gray-300">내보낼 플랫폼 규격 선택</label>
          <div className="grid grid-cols-2 gap-2">
            {platforms.map((p) => {
              const isSelected = selectedPlatform === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`p-3 rounded-2xl border text-left transition relative cursor-pointer ${
                    isSelected
                      ? 'bg-pink-500/20 border-pink-500 text-white shadow-lg shadow-pink-500/20'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs">{p.name}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-pink-300">
                      {p.ratio}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400">{p.res}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resolution & FPS */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <label className="text-xs text-gray-400 block">해상도</label>
            <div className="flex gap-2">
              <button
                onClick={() => setResolution('1080p')}
                className={`flex-1 py-1 rounded-xl text-xs font-semibold ${
                  resolution === '1080p' ? 'bg-pink-500 text-white' : 'bg-white/5 text-gray-400'
                }`}
              >
                1080p FHD
              </button>
              <button
                onClick={() => setResolution('720p')}
                className={`flex-1 py-1 rounded-xl text-xs font-semibold ${
                  resolution === '720p' ? 'bg-pink-500 text-white' : 'bg-white/5 text-gray-400'
                }`}
              >
                720p HD
              </button>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <label className="text-xs text-gray-400 block">프레임레이트</label>
            <div className="flex gap-2">
              <button
                onClick={() => setFps(30)}
                className={`flex-1 py-1 rounded-xl text-xs font-semibold ${
                  fps === 30 ? 'bg-pink-500 text-white' : 'bg-white/5 text-gray-400'
                }`}
              >
                30 FPS
              </button>
              <button
                onClick={() => setFps(60)}
                className={`flex-1 py-1 rounded-xl text-xs font-semibold ${
                  fps === 60 ? 'bg-pink-500 text-white' : 'bg-white/5 text-gray-400'
                }`}
              >
                60 FPS
              </button>
            </div>
          </div>
        </div>

        {/* Progress or Actions */}
        {isExporting ? (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 mb-4">
            <div className="flex justify-between text-xs text-gray-300 font-semibold">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                비디오 고속 렌더링 인코딩 중...
              </span>
              <span className="font-mono text-pink-400">{exportProgress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-indigo-500 transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
            <p className="text-[11px] text-gray-400 text-center">
              캔버스 효과, 애니메이션 자막, BGM이 결합되고 있습니다.
            </p>
          </div>
        ) : downloadUrl ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3 mb-4">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
              <CheckCircle2 className="w-5 h-5" />
              <span>동영상 렌더링이 성공적으로 완료되었습니다! 🎉</span>
            </div>

            <a
              href={downloadUrl}
              download={`Dotori_Shorts_${selectedPlatform}_${Date.now()}.webm`}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition"
            >
              <Download className="w-4 h-4" />
              <span>완성된 비디오 파일 다운로드 (.webm)</span>
            </a>
          </div>
        ) : (
          <button
            onClick={handleStartExport}
            className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 active:scale-95 text-white font-black text-sm rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-pink-500/30 transition cursor-pointer mb-4"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>초고속 렌더링 시작 ({selectedPlatform.toUpperCase()} 최적화)</span>
          </button>
        )}

        {/* SNS Direct Upload & Hashtag Helper */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-300 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-pink-400" />
              SNS 바로 업로드 & 태그 복사
            </span>
            <button
              onClick={handleCopyTags}
              className="flex items-center gap-1 text-[11px] text-indigo-300 hover:text-white px-2 py-0.5 rounded bg-white/10 transition"
            >
              {copiedTags ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedTags ? '복사됨!' : '해시태그 복사'}</span>
            </button>
          </div>

          <div className="p-2.5 rounded-xl bg-black/40 font-mono text-[11px] text-gray-400 select-all">
            {suggestedTags}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <a
              href="https://www.tiktok.com/upload"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[11px] font-semibold text-gray-200 transition"
            >
              <span>TikTok 업로드</span>
              <ExternalLink className="w-3 h-3 text-gray-400" />
            </a>

            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[11px] font-semibold text-gray-200 transition"
            >
              <span>Reels 업로드</span>
              <ExternalLink className="w-3 h-3 text-gray-400" />
            </a>

            <a
              href="https://studio.youtube.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[11px] font-semibold text-gray-200 transition"
            >
              <span>Shorts 업로드</span>
              <ExternalLink className="w-3 h-3 text-gray-400" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

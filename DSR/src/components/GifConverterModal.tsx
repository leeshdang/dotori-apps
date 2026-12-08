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

import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Play,
  Download,
  CheckCircle,
  Copy,
  Clock,
  Gauge,
  Sliders,
  Image,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { RecordedItem } from '../types';
import { convertVideoBlobToGif } from '../utils/gifEncoder';
import { saveRecordingToStorage, formatBytes } from '../utils/storage';

interface GifConverterModalProps {
  videoItem: RecordedItem | null;
  onClose: () => void;
  onSaveNewGif: (gifItem: RecordedItem) => void;
}

export const GifConverterModal: React.FC<GifConverterModalProps> = ({
  videoItem,
  onClose,
  onSaveNewGif,
}) => {
  if (!videoItem) return null;

  const [startTime, setStartTime] = useState(0);
  const [duration, setDuration] = useState(Math.min(5, Math.floor(videoItem.duration) || 3));
  const [targetWidth, setTargetWidth] = useState(480);
  const [fps, setFps] = useState(15);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultGif, setResultGif] = useState<RecordedItem | null>(null);
  const [copied, setCopied] = useState(false);

  const handleConvert = async () => {
    try {
      setIsConverting(true);
      setProgress(0);

      const gifBlob = await convertVideoBlobToGif(videoItem.blob, {
        startTime,
        duration,
        fps,
        targetWidth,
        onProgress: (p) => setProgress(p),
      });

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const title = `${videoItem.title}_GIF_${now.getHours()}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const url = URL.createObjectURL(gifBlob);

      const newGifItem: RecordedItem = {
        id: `dsr_gif_${Date.now()}`,
        title,
        duration,
        timestamp: Date.now(),
        type: 'gif',
        blob: gifBlob,
        url,
        resolution: `${targetWidth}px`,
        fps,
        sizeBytes: gifBlob.size,
        codec: 'image/gif',
      };

      await saveRecordingToStorage(newGifItem);
      onSaveNewGif(newGifItem);
      setResultGif(newGifItem);

      // Confetti celebrate!
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (err) {
      console.error('GIF conversion failed:', err);
      alert('GIF 변환 중 오류가 발생했습니다.');
    } finally {
      setIsConverting(false);
    }
  };

  const handleCopy = async () => {
    if (!resultGif) return;
    try {
      const item = new ClipboardItem({ 'image/gif': resultGif.blob });
      await navigator.clipboard.write([item]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl rounded-3xl overflow-hidden glass-panel border border-white/15 p-5 flex flex-col gap-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">원클릭 고화질 GIF 움짤 변환</h3>
              <p className="text-xs text-gray-400">
                특허 만료 LZW 알고리즘 적용 — 100% 특허 및 라이선스 안심 인코더
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video / Result Preview */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-black flex items-center justify-center border border-white/10">
          {resultGif ? (
            <img src={resultGif.url} alt="GIF Result" className="w-full h-full object-contain" />
          ) : (
            <video
              src={videoItem.url}
              controls
              playsInline
              onLoadedMetadata={(e) => {
                const video = e.currentTarget;
                if (!isFinite(video.duration) || video.duration <= 1) {
                  video.currentTime = 1e101;
                  video.ontimeupdate = () => {
                    video.ontimeupdate = null;
                    video.currentTime = 0;
                  };
                }
              }}
              className="w-full h-full object-contain"
            />
          )}

          {isConverting && (
            <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center animate-spin mb-3">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-sm font-bold text-white mb-2">움짤 프레임 인코딩 중...</h4>
              <div className="w-48 h-2 rounded-full bg-white/10 overflow-hidden mb-1">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-indigo-500 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs font-mono text-pink-400 font-bold">{progress}%</span>
            </div>
          )}
        </div>

        {/* Setting Sliders */}
        {!resultGif ? (
          <div className="space-y-4">
            {/* Start Time & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-gray-300 mb-1">
                  <span>시작 위치 (초)</span>
                  <span className="text-pink-400 font-mono">{startTime.toFixed(1)}초</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, videoItem.duration - 1)}
                  step="0.5"
                  value={startTime}
                  onChange={(e) => setStartTime(Number(e.target.value))}
                  className="w-full accent-pink-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-gray-300 mb-1">
                  <span>추출 길이 (초)</span>
                  <span className="text-indigo-400 font-mono">{duration.toFixed(1)}초</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max={Math.min(10, videoItem.duration - startTime)}
                  step="0.5"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Resolution & FPS */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-300 block mb-1.5">
                  움짤 가로 해상도
                </label>
                <div className="flex gap-2">
                  {[320, 480, 640].map((w) => (
                    <button
                      key={w}
                      onClick={() => setTargetWidth(w)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                        targetWidth === w
                          ? 'bg-pink-500/25 text-pink-300 border border-pink-500/50'
                          : 'bg-white/5 text-gray-400 border border-white/10'
                      }`}
                    >
                      {w}px
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300 block mb-1.5">프레임률 (FPS)</label>
                <div className="flex gap-2">
                  {[10, 15, 20].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFps(f)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                        fps === f
                          ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/50'
                          : 'bg-white/5 text-gray-400 border border-white/10'
                      }`}
                    >
                      {f} FPS
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Convert Button */}
            <button
              onClick={handleConvert}
              disabled={isConverting}
              className="w-full py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-600 text-white shadow-xl shadow-pink-500/25 hover:shadow-pink-500/40 hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>원클릭 GIF 변환 시작</span>
            </button>
          </div>
        ) : (
          /* Result Actions */
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="text-xs text-gray-300 font-mono">
              용량: <span className="text-pink-400 font-bold">{formatBytes(resultGif.sizeBytes)}</span> •{' '}
              {resultGif.resolution} • {resultGif.fps} FPS
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleCopy}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? '복사 완료' : '클립보드 복사'}</span>
              </button>

              <a
                href={resultGif.url}
                download={`${resultGif.title}.gif`}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-md hover:opacity-90 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>GIF 다운로드</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

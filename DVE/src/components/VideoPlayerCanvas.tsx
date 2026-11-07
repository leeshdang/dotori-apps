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

import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  VideoClip,
  SubtitleTrack,
  StickerOverlay,
  AspectRatioType,
} from '../types';

interface VideoPlayerCanvasProps {
  clip: VideoClip | null;
  currentTime: number;
  isPlaying: boolean;
  aspectRatio: AspectRatioType;
  subtitles: SubtitleTrack[];
  stickers: StickerOverlay[];
  selectedSubtitleId: string | null;
  selectedStickerId: string | null;
  onSelectSubtitle: (id: string | null) => void;
  onSelectSticker: (id: string | null) => void;
  onUpdateSubtitlePosition: (id: string, x: number, y: number) => void;
  onUpdateStickerPosition: (id: string, x: number, y: number) => void;
  onTogglePlay: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export const VideoPlayerCanvas: React.FC<VideoPlayerCanvasProps> = ({
  clip,
  currentTime,
  isPlaying,
  aspectRatio,
  subtitles,
  stickers,
  selectedSubtitleId,
  selectedStickerId,
  onSelectSubtitle,
  onSelectSticker,
  onUpdateSubtitlePosition,
  onUpdateStickerPosition,
  onTogglePlay,
  videoRef,
  canvasRef,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [draggingItem, setDraggingItem] = useState<{ type: 'sub' | 'sticker'; id: string } | null>(null);

  // Aspect ratio pixel dimensions for the canvas rendering buffer
  const getCanvasDimensions = () => {
    switch (aspectRatio) {
      case '9:16':
        return { width: 720, height: 1280 };
      case '1:1':
        return { width: 1080, height: 1080 };
      case '16:9':
        return { width: 1280, height: 720 };
      case '4:5':
        return { width: 1080, height: 1350 };
      default:
        return { width: 720, height: 1280 };
    }
  };

  const { width: targetW, height: targetH } = getCanvasDimensions();

  // Draw frame onto canvas
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    // 1. Clear & Background
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, targetW, targetH);

    // If no video clip loaded, show aesthetic placeholder
    if (!clip || !video || video.readyState < 2) {
      ctx.fillStyle = '#12131d';
      ctx.fillRect(0, 0, targetW, targetH);

      // Gradient accent
      const grad = ctx.createRadialGradient(targetW / 2, targetH / 2, 50, targetW / 2, targetH / 2, targetW / 1.5);
      grad.addColorStop(0, 'rgba(236, 72, 153, 0.15)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, targetW, targetH);

      ctx.font = 'bold 36px Pretendard, sans-serif';
      ctx.fillStyle = '#f472b6';
      ctx.textAlign = 'center';
      ctx.fillText('상단 [비디오 불러오기]를 눌러보세요 🎬', targetW / 2, targetH / 2 - 25);
      ctx.font = '500 24px Pretendard, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('또는 동영상 파일을 화면으로 드래그 앤 드롭하세요 ✨', targetW / 2, targetH / 2 + 20);
      return;
    }

    // 2. Prepare filter string
    const f = clip.filters;
    let filterString = `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) blur(${f.blur}px)`;
    if (f.warmth !== 0) {
      filterString += ` sepia(${Math.abs(f.warmth) * 0.6}%)`;
    }
    if (clip.effect === 'bw') {
      filterString += ' grayscale(100%)';
    } else if (clip.effect === 'pastel') {
      filterString += ' saturate(130%) brightness(110%) contrast(90%)';
    } else if (clip.effect === 'cyberpunk') {
      filterString += ' saturate(180%) contrast(125%) hue-rotate(-20deg)';
    }

    // 3. Draw Video with Transformation (rotation, flip, aspect cover)
    ctx.save();
    ctx.filter = filterString;

    // Transformation origin at center
    ctx.translate(targetW / 2, targetH / 2);

    if (clip.rotation) {
      ctx.rotate((clip.rotation * Math.PI) / 180);
    }
    if (clip.flipH || clip.flipV) {
      ctx.scale(clip.flipH ? -1 : 1, clip.flipV ? -1 : 1);
    }

    // Aspect ratio fitting: scale to cover
    const vW = video.videoWidth || 720;
    const vH = video.videoHeight || 1280;

    let drawW = targetW;
    let drawH = targetH;
    const isRotated90or270 = clip.rotation === 90 || clip.rotation === 270;
    const effTargetW = isRotated90or270 ? targetH : targetW;
    const effTargetH = isRotated90or270 ? targetW : targetH;

    const scale = Math.max(effTargetW / vW, effTargetH / vH);
    drawW = vW * scale;
    drawH = vH * scale;

    // Handle Chroma Key if enabled
    if (clip.chromaKey && clip.chromaKey.enabled) {
      // Draw to temporary canvas for keying
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = drawW;
      tempCanvas.height = drawH;
      const tempCtx = tempCanvas.getContext('2d');
      if (tempCtx) {
        tempCtx.drawImage(video, 0, 0, drawW, drawH);
        const imgData = tempCtx.getImageData(0, 0, drawW, drawH);
        const data = imgData.data;

        // Parse key color (hex to rgb)
        const hex = clip.chromaKey.color.replace('#', '');
        const kr = parseInt(hex.substring(0, 2), 16) || 0;
        const kg = parseInt(hex.substring(2, 4), 16) || 255;
        const kb = parseInt(hex.substring(4, 6), 16) || 0;
        const threshold = clip.chromaKey.similarity * 2.5;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const dist = Math.sqrt((r - kr) ** 2 + (g - kg) ** 2 + (b - kb) ** 2);
          if (dist < threshold) {
            data[i + 3] = 0; // Transparent
          }
        }
        tempCtx.putImageData(imgData, 0, 0);

        // Draw virtual background first
        ctx.fillStyle = clip.chromaKey.bgColor || '#1e1b4b';
        ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
        ctx.drawImage(tempCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
      }
    } else {
      ctx.drawImage(video, -drawW / 2, -drawH / 2, drawW, drawH);
    }

    ctx.restore();
    ctx.filter = 'none';

    // 4. Post-processing Special Effects
    if (clip.effect === 'retro_vhs') {
      // Scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      for (let y = 0; y < targetH; y += 4) {
        ctx.fillRect(0, y, targetW, 1.5);
      }
      // VHS Date badge
      ctx.font = '700 24px monospace';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'left';
      ctx.fillText('PLAY 📼', 30, 50);
      ctx.fillText('SP 00:00:00', 30, 85);
    } else if (clip.effect === 'glitch') {
      // Random slice shift
      const sliceCount = 4;
      for (let i = 0; i < sliceCount; i++) {
        const sy = Math.random() * targetH;
        const sh = 10 + Math.random() * 25;
        const dx = (Math.random() - 0.5) * 20;
        ctx.drawImage(canvas, 0, sy, targetW, sh, dx, sy, targetW, sh);
      }
    } else if (clip.effect === 'film_grain') {
      // Random stochastic noise
      const grainImg = ctx.createImageData(100, 100);
      for (let i = 0; i < grainImg.data.length; i += 4) {
        const val = Math.random() * 255;
        grainImg.data[i] = val;
        grainImg.data[i + 1] = val;
        grainImg.data[i + 2] = val;
        grainImg.data[i + 3] = 20;
      }
      const grainPatCanvas = document.createElement('canvas');
      grainPatCanvas.width = 100;
      grainPatCanvas.height = 100;
      grainPatCanvas.getContext('2d')?.putImageData(grainImg, 0, 0);
      const pattern = ctx.createPattern(grainPatCanvas, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, targetW, targetH);
      }
    } else if (clip.effect === 'vignette') {
      const vigGrad = ctx.createRadialGradient(targetW / 2, targetH / 2, targetW * 0.4, targetW / 2, targetH / 2, targetW * 0.85);
      vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vigGrad.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    // 5. Render Active Stickers
    stickers.forEach((st) => {
      if (currentTime >= st.startTime && currentTime <= st.endTime) {
        ctx.save();
        const px = (st.posX / 100) * targetW;
        const py = (st.posY / 100) * targetH;
        ctx.translate(px, py);

        // Animation calculation
        let scaleAnim = st.scale;
        let rotAnim = (st.rotation * Math.PI) / 180;
        const relTime = currentTime - st.startTime;

        if (st.animation === 'pulse') {
          scaleAnim *= 1 + Math.sin(relTime * 8) * 0.12;
        } else if (st.animation === 'bounce') {
          scaleAnim *= 1 + Math.abs(Math.sin(relTime * 6)) * 0.18;
        } else if (st.animation === 'spin') {
          rotAnim += relTime * 3;
        } else if (st.animation === 'float') {
          ctx.translate(0, Math.sin(relTime * 4) * 12);
        }

        ctx.rotate(rotAnim);
        ctx.scale(scaleAnim, scaleAnim);

        // Highlight selection border
        if (selectedStickerId === st.id) {
          ctx.strokeStyle = '#ec4899';
          ctx.lineWidth = 3;
          ctx.strokeRect(-40, -40, 80, 80);
        }

        if (st.type === 'emoji' || st.type === 'badge') {
          ctx.font = '64px Pretendard, "Apple Color Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(st.content, 0, 0);
        }
        ctx.restore();
      }
    });

    // 6. Render Active Subtitles
    subtitles.forEach((sub) => {
      if (currentTime >= sub.startTime && currentTime <= sub.endTime) {
        ctx.save();
        const px = (sub.posX / 100) * targetW;
        const py = (sub.posY / 100) * targetH;
        ctx.translate(px, py);

        // Subtitle Animation
        const relTime = currentTime - sub.startTime;
        let opacity = 1;
        let animScale = 1;
        let textToDisplay = sub.text;

        if (sub.animation === 'fade') {
          opacity = Math.min(1, relTime / 0.25);
        } else if (sub.animation === 'pop') {
          animScale = relTime < 0.2 ? 0.7 + (relTime / 0.2) * 0.35 : 1;
        } else if (sub.animation === 'slide_up') {
          const slideOffset = relTime < 0.25 ? (1 - relTime / 0.25) * 30 : 0;
          ctx.translate(0, slideOffset);
        } else if (sub.animation === 'typewriter') {
          const totalChars = sub.text.length;
          const charsToShow = Math.min(totalChars, Math.floor(relTime * 15));
          textToDisplay = sub.text.slice(0, charsToShow);
        } else if (sub.animation === 'bounce') {
          animScale = 1 + Math.sin(relTime * 8) * 0.08;
        } else if (sub.animation === 'neon') {
          ctx.shadowColor = '#ec4899';
          ctx.shadowBlur = 18;
        }

        ctx.globalAlpha = opacity;
        ctx.scale(animScale, animScale);

        // Measure text for background pill
        ctx.font = `bold ${sub.fontSize}px "${sub.font}", Pretendard, sans-serif`;
        ctx.textAlign = sub.textAlign;
        ctx.textBaseline = 'middle';
        const metrics = ctx.measureText(textToDisplay);
        const textW = metrics.width;
        const textH = sub.fontSize * 1.25;

        // Selection indicator
        if (selectedSubtitleId === sub.id) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(-textW / 2 - 16, -textH / 2 - 8, textW + 32, textH + 16);
        }

        // Draw Pill Background
        if (sub.hasBackground) {
          ctx.fillStyle = sub.bgColor || 'rgba(0, 0, 0, 0.65)';
          ctx.beginPath();
          ctx.roundRect(-textW / 2 - sub.bgPadding, -textH / 2 - sub.bgPadding / 2, textW + sub.bgPadding * 2, textH + sub.bgPadding, 12);
          ctx.fill();
        }

        // Draw Stroke (Outline for high readability in video)
        if (sub.strokeWidth > 0) {
          ctx.strokeStyle = sub.strokeColor || '#000000';
          ctx.lineWidth = sub.strokeWidth;
          ctx.lineJoin = 'round';
          ctx.strokeText(textToDisplay, 0, 0);
        }

        // Draw Main Text
        ctx.fillStyle = sub.color || '#ffffff';
        ctx.fillText(textToDisplay, 0, 0);

        ctx.restore();
      }
    });
  }, [
    clip,
    currentTime,
    targetW,
    targetH,
    subtitles,
    stickers,
    selectedSubtitleId,
    selectedStickerId,
    videoRef,
    canvasRef,
  ]);

  // Animation Loop when playing or updating frame
  useEffect(() => {
    let animId: number;
    const loop = () => {
      renderFrame();
      if (isPlaying) {
        animId = requestAnimationFrame(loop);
      }
    };

    renderFrame();
    if (isPlaying) {
      animId = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, renderFrame]);

  // Handle Dragging Subtitles & Stickers directly on canvas
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Check if clicked near an active subtitle
    for (const sub of subtitles) {
      if (currentTime >= sub.startTime && currentTime <= sub.endTime) {
        const dist = Math.hypot(clickX - sub.posX, clickY - sub.posY);
        if (dist < 12) {
          onSelectSubtitle(sub.id);
          onSelectSticker(null);
          setDraggingItem({ type: 'sub', id: sub.id });
          return;
        }
      }
    }

    // Check if clicked near an active sticker
    for (const st of stickers) {
      if (currentTime >= st.startTime && currentTime <= st.endTime) {
        const dist = Math.hypot(clickX - st.posX, clickY - st.posY);
        if (dist < 12) {
          onSelectSticker(st.id);
          onSelectSubtitle(null);
          setDraggingItem({ type: 'sticker', id: st.id });
          return;
        }
      }
    }

    // Otherwise toggle play/pause
    onTogglePlay();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingItem) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const newX = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const newY = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));

    if (draggingItem.type === 'sub') {
      onUpdateSubtitlePosition(draggingItem.id, Math.round(newX), Math.round(newY));
    } else {
      onUpdateStickerPosition(draggingItem.id, Math.round(newX), Math.round(newY));
    }
  };

  const handlePointerUp = () => {
    setDraggingItem(null);
  };

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center w-full h-full p-2 select-none"
    >
      {/* Hidden Source Video Element used as frame texture source */}
      <video
        ref={videoRef}
        src={clip?.url}
        crossOrigin="anonymous"
        playsInline
        preload="auto"
        className="hidden"
      />

      {/* Primary Video Stage Canvas */}
      <div
        className="relative flex items-center justify-center overflow-hidden rounded-2xl bg-black border border-white/10 shadow-2xl transition-all"
        style={{
          aspectRatio:
            aspectRatio === '9:16'
              ? '9 / 16'
              : aspectRatio === '1:1'
              ? '1 / 1'
              : aspectRatio === '16:9'
              ? '16 / 9'
              : '4 / 5',
          maxHeight: '100%',
          maxWidth: '100%',
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-full h-full object-contain cursor-pointer"
        />

        {/* Drag Helper Tooltip */}
        {draggingItem && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-pink-500/90 text-white text-xs font-semibold rounded-full backdrop-blur pointer-events-none animate-pulse">
            위치 이동 중... (원하는 위치에 놓으세요)
          </div>
        )}
      </div>
    </div>
  );
};

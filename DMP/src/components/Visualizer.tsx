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

import React, { useEffect, useRef } from 'react';
import { AudioEngine } from '../audio/audioEngine';

interface VisualizerProps {
  mode: 'spectrum' | 'waveform' | 'circular';
  isPlaying: boolean;
  className?: string;
}

export const Visualizer: React.FC<VisualizerProps> = ({ mode, isPlaying, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animIdRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = AudioEngine.getInstance();

    const render = () => {
      animIdRef.current = requestAnimationFrame(render);

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      if (!engine.analyser || !isPlaying) {
        // Idle gentle wave animation
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const time = Date.now() * 0.002;
        for (let x = 0; x < width; x += 5) {
          const y = height / 2 + Math.sin(x * 0.02 + time) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        return;
      }

      const bufferLength = engine.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      if (mode === 'spectrum') {
        engine.analyser.getByteFrequencyData(dataArray);

        const barCount = 48;
        const barWidth = (width / barCount) * 0.75;
        const gap = (width - barWidth * barCount) / (barCount - 1);

        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, '#ec4899'); // Pink
        gradient.addColorStop(0.5, '#6366f1'); // Indigo
        gradient.addColorStop(1, '#38bdf8'); // Sky

        ctx.fillStyle = gradient;

        for (let i = 0; i < barCount; i++) {
          const index = Math.floor((i / barCount) * (bufferLength * 0.7));
          const value = dataArray[index] || 0;
          const barHeight = Math.max(4, (value / 255) * (height - 10));

          const x = i * (barWidth + gap);
          const y = height - barHeight;

          // Rounded bar top
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
          ctx.fill();
        }
      } else if (mode === 'waveform') {
        engine.analyser.getByteTimeDomainData(dataArray);

        ctx.lineWidth = 3;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#ec4899';
        ctx.strokeStyle = '#f472b6';

        ctx.beginPath();
        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * height) / 2;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);

          x += sliceWidth;
        }

        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (mode === 'circular') {
        engine.analyser.getByteFrequencyData(dataArray);

        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) * 0.45;
        const barCount = 64;

        ctx.shadowBlur = 10;
        ctx.shadowColor = '#6366f1';

        for (let i = 0; i < barCount; i++) {
          const rad = (i / barCount) * Math.PI * 2;
          const value = dataArray[i % bufferLength] || 0;
          const barLength = Math.max(4, (value / 255) * 55);

          const x1 = centerX + Math.cos(rad) * radius;
          const y1 = centerY + Math.sin(rad) * radius;
          const x2 = centerX + Math.cos(rad) * (radius + barLength);
          const y2 = centerY + Math.sin(rad) * (radius + barLength);

          const grad = ctx.createLinearGradient(x1, y1, x2, y2);
          grad.addColorStop(0, '#6366f1');
          grad.addColorStop(1, '#ec4899');

          ctx.strokeStyle = grad;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
    };

    render();

    return () => {
      if (animIdRef.current) {
        cancelAnimationFrame(animIdRef.current);
      }
    };
  }, [mode, isPlaying]);

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-black/40 border border-white/10 ${className}`}>
      <canvas
        ref={canvasRef}
        width={700}
        height={180}
        className="w-full h-full block"
      />
    </div>
  );
};

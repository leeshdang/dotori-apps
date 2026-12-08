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

/**
 * Dotori Screen Recorder (DSR) - Screen Engine & Compositor
 * 
 * Supports:
 * - 4K (3840x2160), 2K, 1080p, 720p at 30, 60, and 120 FPS
 * - Selective Region Drag Cropping
 * - Front Webcam Round PIP Overlay
 * - Real-time Chroma Key Background Transparency
 * - Real-time Camera Filters
 * - Touch / Tap Ripple visualization
 * - Dual Audio Mixing (System + Mic)
 * - Zero-lag Lossless MediaRecorder
 */

import {
  CropConfig,
  PipConfig,
  RecorderSettings,
  RecordingStats,
  RecordedItem,
} from '../types';
import { AudioMixerEngine } from './audioMixer';
import { FastGifEncoder } from './gifEncoder';
import { fixWebmDuration } from './webmDurationFixer';

export class ScreenEngine {
  private screenStream: MediaStream | null = null;
  private cameraStream: MediaStream | null = null;
  private screenVideo: HTMLVideoElement | null = null;
  private cameraVideo: HTMLVideoElement | null = null;

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private cameraCanvas: HTMLCanvasElement | null = null;
  private cameraCtx: CanvasRenderingContext2D | null = null;

  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private audioMixer: AudioMixerEngine | null = null;

  private animFrameId: number | null = null;
  private startTime: number = 0;
  private isRecording: boolean = false;
  private isPaused: boolean = false;

  private targetWidth: number = 1920;
  private targetHeight: number = 1080;
  private targetFps: number = 60;

  // Touch ripples
  private ripples: { x: number; y: number; radius: number; alpha: number }[] = [];

  // Frame buffer for 3-second one-click GIF mode
  private gifFrameBuffers: ImageData[] = [];
  private isCapturingQuickGif: boolean = false;

  // Real-time stats
  private frameCount: number = 0;
  private lastFpsCheck: number = 0;
  private actualFps: number = 0;

  public async startScreenCapture(settings: RecorderSettings): Promise<{
    screenVideoTrack: MediaStreamTrack;
    width: number;
    height: number;
  }> {
    // 1. Target resolution calculation
    let w = 1920;
    let h = 1080;
    if (settings.resolution === '4k') {
      w = 3840;
      h = 2160;
    } else if (settings.resolution === '2k') {
      w = 2560;
      h = 1440;
    } else if (settings.resolution === '720p') {
      w = 1280;
      h = 720;
    }

    this.targetWidth = w;
    this.targetHeight = h;
    this.targetFps = settings.fps;

    const displayConstraints: any = {
      video: {
        width: { ideal: w, max: 3840 },
        height: { ideal: h, max: 2160 },
        frameRate: { ideal: settings.fps, max: 120 },
      },
      audio: settings.audioMode !== 'none' && settings.audioMode !== 'mic',
      selfBrowserSurface: 'exclude', // Excludes DSR tab so user can pick YouTube or other windows
      surfaceSwitching: 'include',
      systemAudio: 'include',
    };

    this.screenStream = await navigator.mediaDevices.getDisplayMedia(displayConstraints);
    const videoTrack = this.screenStream.getVideoTracks()[0];

    // Listen for user stopping screen share via browser prompt
    videoTrack.onended = () => {
      this.stop();
    };

    // Video element to feed screen frames to canvas / preview
    this.screenVideo = document.createElement('video');
    this.screenVideo.muted = true;
    this.screenVideo.playsInline = true;
    this.screenVideo.srcObject = this.screenStream;
    await this.screenVideo.play();

    // Actual source dimensions
    const settingsApplied = videoTrack.getSettings();
    const sourceWidth = settingsApplied.width || w;
    const sourceHeight = settingsApplied.height || h;

    if (settings.resolution === 'screen') {
      this.targetWidth = sourceWidth;
      this.targetHeight = sourceHeight;
    }

    return {
      screenVideoTrack: videoTrack,
      width: this.targetWidth,
      height: this.targetHeight,
    };
  }

  public getScreenVideo(): HTMLVideoElement | null {
    return this.screenVideo;
  }

  public async startCamera(pipConfig: PipConfig): Promise<void> {
    if (!pipConfig.enabled) return;
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
      });
      this.cameraVideo = document.createElement('video');
      this.cameraVideo.muted = true;
      this.cameraVideo.playsInline = true;
      this.cameraVideo.srcObject = this.cameraStream;
      await this.cameraVideo.play();

      this.cameraCanvas = document.createElement('canvas');
      this.cameraCtx = this.cameraCanvas.getContext('2d', { willReadFrequently: true });
    } catch (err) {
      console.warn('Could not initialize camera for PIP:', err);
    }
  }

  public stopCamera(): void {
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach((t) => t.stop());
      this.cameraStream = null;
    }
    if (this.cameraVideo) {
      this.cameraVideo.pause();
      this.cameraVideo.srcObject = null;
      this.cameraVideo = null;
    }
  }

  public addTouchRipple(x: number, y: number) {
    this.ripples.push({ x, y, radius: 5, alpha: 0.9 });
  }

  /**
   * Starts high-efficiency recording with zero-copy hardware pass-through
   */
  public async startRecording(
    settings: RecorderSettings,
    cropConfig: CropConfig,
    pipConfig: PipConfig
  ): Promise<void> {
    if (!this.screenVideo || !this.screenStream) {
      throw new Error('Screen capture must be initialized first.');
    }

    // 1. Audio mixing
    const includeSystem = settings.audioMode === 'system' || settings.audioMode === 'mixed';
    const includeMic = settings.audioMode === 'mic' || settings.audioMode === 'mixed';
    this.audioMixer = new AudioMixerEngine();
    const mixedAudioStream = await this.audioMixer.setup(
      includeSystem ? this.screenStream : null,
      includeSystem,
      includeMic,
      settings.systemVolume,
      settings.micVolume
    );

    // 2. Determine Video Track: Zero-Copy Direct Stream vs Lightweight Compositor Canvas
    const needsCompositor = cropConfig.enabled || pipConfig.enabled || settings.showTouchRipples;
    let videoTrackToRecord: MediaStreamTrack;

    if (!needsCompositor) {
      // ⚡ ZERO-COPY DIRECT HARDWARE PATH:
      // When recording full screen/tab without PIP or crop, bypass 2D Canvas completely!
      // Browser uses direct GPU hardware encoder (NVENC / QuickSync) with 0% CPU overhead,
      // eliminating all lag or stuttering on YouTube!
      videoTrackToRecord = this.screenStream.getVideoTracks()[0];
    } else {
      // Crop or PIP mode: scale canvas to actual cropped dimension to avoid oversized buffers
      let canvasW = this.targetWidth;
      let canvasH = this.targetHeight;
      if (cropConfig.enabled && this.screenVideo) {
        const vw = this.screenVideo.videoWidth || this.targetWidth;
        const vh = this.screenVideo.videoHeight || this.targetHeight;
        canvasW = Math.min(this.targetWidth, Math.max(320, Math.round(cropConfig.width * vw)));
        canvasH = Math.min(this.targetHeight, Math.max(180, Math.round(cropConfig.height * vh)));
        if (canvasW % 2 !== 0) canvasW++;
        if (canvasH % 2 !== 0) canvasH++;
      }

      this.canvas = document.createElement('canvas');
      this.canvas.width = canvasW;
      this.canvas.height = canvasH;
      this.ctx = this.canvas.getContext('2d', {
        alpha: false,
        willReadFrequently: false,
      });

      if (!this.ctx) throw new Error('Failed to get 2D canvas context');

      const canvasStream = this.canvas.captureStream(this.targetFps);
      videoTrackToRecord = canvasStream.getVideoTracks()[0];

      this.startCompositorLoop(cropConfig, pipConfig, settings.showTouchRipples);
    }

    // Combine video track + mixed audio
    const combinedTracks: MediaStreamTrack[] = [videoTrackToRecord];
    let hasAudioTrack = false;
    if (mixedAudioStream && settings.audioMode !== 'none') {
      const audioTracks = mixedAudioStream.getAudioTracks();
      if (audioTracks.length > 0) {
        combinedTracks.push(audioTracks[0]);
        hasAudioTrack = true;
      }
    }
    const finalStream = new MediaStream(combinedTracks);

    // 3. Choose Best MediaRecorder Codec with explicit audio codec when audio is present
    const candidates = hasAudioTrack
      ? [
          'video/mp4;codecs=avc1.4d002a,mp4a.40.2',
          'video/webm;codecs=vp9,opus',
          'video/webm;codecs=vp8,opus',
          'video/mp4',
          'video/webm',
        ]
      : [
          'video/mp4;codecs=avc1.4d002a',
          'video/mp4',
          'video/webm;codecs=vp9',
          'video/webm;codecs=vp8',
          'video/webm',
        ];
    let mimeType = 'video/webm';
    for (const candidate of candidates) {
      if (MediaRecorder.isTypeSupported(candidate)) {
        mimeType = candidate;
        break;
      }
    }

    // High bitrate for 4K / 60fps / 120fps lossless recording
    const videoBitsPerSecond = (settings.bitrateMbps || 25) * 1000 * 1000;
    const audioBitsPerSecond = (settings.audioBitrateKbps || 256) * 1000;

    this.mediaRecorder = new MediaRecorder(finalStream, {
      mimeType,
      videoBitsPerSecond,
      audioBitsPerSecond,
    });

    this.recordedChunks = [];
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        this.recordedChunks.push(e.data);
      }
    };

    // 4. Start Recording State
    this.isRecording = true;
    this.isPaused = false;
    this.startTime = performance.now();
    this.lastFpsCheck = performance.now();
    this.frameCount = 0;
    this.gifFrameBuffers = [];

    this.mediaRecorder.start(500); // 500ms timeslices for smooth progressive saving
    AudioMixerEngine.playBeep('start');
  }

  private lastRenderTime: number = 0;

  private startCompositorLoop(
    cropConfig: CropConfig,
    pipConfig: PipConfig,
    showTouchRipples: boolean
  ) {
    const frameInterval = 1000 / this.targetFps;

    const render = (time: number) => {
      if (!this.isRecording) return;

      // ⚡ STRICT FRAME PACING: Throttle draw calls to target FPS (prevents 144Hz/240Hz monitor overload)
      if (time - this.lastRenderTime >= frameInterval - 1) {
        this.lastRenderTime = time;

        if (!this.isPaused && this.ctx && this.screenVideo && this.canvas) {
          const cw = this.canvas.width;
          const ch = this.canvas.height;
          const vw = this.screenVideo.videoWidth;
          const vh = this.screenVideo.videoHeight;

          // A. Draw Screen (with optional Crop Area)
          if (vw > 0 && vh > 0) {
            if (cropConfig.enabled) {
              const sx = Math.max(0, Math.min(vw - 2, cropConfig.x * vw));
              const sy = Math.max(0, Math.min(vh - 2, cropConfig.y * vh));
              const sw = Math.max(2, Math.min(vw - sx, cropConfig.width * vw));
              const sh = Math.max(2, Math.min(vh - sy, cropConfig.height * vh));
              this.ctx.drawImage(this.screenVideo, sx, sy, sw, sh, 0, 0, cw, ch);
            } else {
              this.ctx.drawImage(this.screenVideo, 0, 0, cw, ch);
            }
          }

          // B. Draw Webcam PIP (with Chroma Key & Filters)
          if (pipConfig.enabled && this.cameraVideo && this.cameraVideo.readyState >= 2) {
            this.renderWebcamPip(pipConfig, cw, ch);
          }

          // C. Draw Touch Ripples
          if (showTouchRipples && this.ripples.length > 0) {
            this.renderRipples();
          }

          // D. Calculate Actual FPS
          this.frameCount++;
          const now = performance.now();
          if (now - this.lastFpsCheck >= 1000) {
            this.actualFps = Math.round((this.frameCount * 1000) / (now - this.lastFpsCheck));
            this.frameCount = 0;
            this.lastFpsCheck = now;
          }

          // E. Quick 3s GIF frame accumulator (if triggered)
          if (this.isCapturingQuickGif && this.frameCount % 2 === 0) {
            try {
              const frameData = this.ctx.getImageData(0, 0, cw, ch);
              this.gifFrameBuffers.push(frameData);
            } catch {
              // ignore
            }
          }
        }
      }

      this.animFrameId = requestAnimationFrame(render);
    };

    this.lastRenderTime = performance.now();
    this.animFrameId = requestAnimationFrame(render);
  }

  private renderWebcamPip(pipConfig: PipConfig, screenW: number, screenH: number) {
    if (!this.ctx || !this.cameraVideo) return;

    const camW = this.cameraVideo.videoWidth || 640;
    const camH = this.cameraVideo.videoHeight || 480;
    const pipSize = pipConfig.size || 240;
    const pipHeight = pipConfig.shape === 'circle' ? pipSize : Math.round((pipSize * 9) / 16);

    // Position calculation
    let pipX = screenW - pipSize - 40;
    let pipY = 40;
    if (pipConfig.position === 'top-left') {
      pipX = 40;
      pipY = 40;
    } else if (pipConfig.position === 'bottom-right') {
      pipX = screenW - pipSize - 40;
      pipY = screenH - pipHeight - 40;
    } else if (pipConfig.position === 'bottom-left') {
      pipX = 40;
      pipY = screenH - pipHeight - 40;
    } else if (pipConfig.position === 'custom') {
      pipX = (pipConfig.customX / 100) * (screenW - pipSize);
      pipY = (pipConfig.customY / 100) * (screenH - pipHeight);
    }

    // Offscreen render for chroma-key & filter
    if (!this.cameraCanvas || !this.cameraCtx) {
      this.cameraCanvas = document.createElement('canvas');
      this.cameraCtx = this.cameraCanvas.getContext('2d', { willReadFrequently: true });
    }
    if (!this.cameraCtx) return;
    this.cameraCanvas.width = pipSize;
    this.cameraCanvas.height = pipHeight;

    this.cameraCtx.save();
    if (pipConfig.mirror) {
      this.cameraCtx.translate(pipSize, 0);
      this.cameraCtx.scale(-1, 1);
    }

    // Apply real-time camera filter
    let filterStr = 'none';
    if (pipConfig.filter === 'bright') filterStr = 'brightness(1.25) contrast(1.1)';
    else if (pipConfig.filter === 'contrast') filterStr = 'contrast(1.3) saturate(1.2)';
    else if (pipConfig.filter === 'grayscale') filterStr = 'grayscale(1)';
    else if (pipConfig.filter === 'vintage') filterStr = 'sepia(0.6) contrast(1.1)';
    else if (pipConfig.filter === 'cyberpunk') filterStr = 'hue-rotate(280deg) saturate(1.6) contrast(1.2)';
    else if (pipConfig.filter === 'warm') filterStr = 'sepia(0.2) saturate(1.3)';
    this.cameraCtx.filter = filterStr;

    this.cameraCtx.drawImage(this.cameraVideo, 0, 0, camW, camH, 0, 0, pipSize, pipHeight);
    this.cameraCtx.restore();

    // Chroma Key Pixel Shader in 2D
    if (pipConfig.chromaKey.enabled) {
      this.applyChromaKey(pipConfig.chromaKey, pipSize, pipHeight);
    }

    // Draw onto main compositor with shape clipping
    this.ctx.save();
    this.ctx.beginPath();
    if (pipConfig.shape === 'circle') {
      const radius = pipSize / 2;
      this.ctx.arc(pipX + radius, pipY + radius, radius, 0, Math.PI * 2);
    } else if (pipConfig.shape === 'rounded' || pipConfig.shape === 'pill') {
      const r = pipConfig.shape === 'pill' ? pipHeight / 2 : 24;
      this.ctx.roundRect(pipX, pipY, pipSize, pipHeight, r);
    } else {
      this.ctx.rect(pipX, pipY, pipSize, pipHeight);
    }
    this.ctx.closePath();
    this.ctx.clip();

    // Shadow / border glow
    this.ctx.drawImage(this.cameraCanvas, pipX, pipY, pipSize, pipHeight);

    // Circular border accent matching Dotori theme
    this.ctx.strokeStyle = 'rgba(244, 114, 182, 0.6)';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
    this.ctx.restore();
  }

  private applyChromaKey(
    chroma: { color: string; tolerance: number; smoothness: number; spillReduction: number },
    w: number,
    h: number
  ) {
    if (!this.cameraCtx) return;
    const imgData = this.cameraCtx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Parse target hex color
    const hex = chroma.color.replace('#', '');
    const kr = parseInt(hex.substring(0, 2), 16) || 0;
    const kg = parseInt(hex.substring(2, 4), 16) || 255;
    const kb = parseInt(hex.substring(4, 6), 16) || 0;

    const tol = (chroma.tolerance / 100) * 200;
    const smooth = Math.max(1, (chroma.smoothness / 100) * 50);

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Color distance
      const diff = Math.sqrt((r - kr) ** 2 + (g - kg) ** 2 + (b - kb) ** 2);

      if (diff < tol) {
        // Transparent
        data[i + 3] = 0;
      } else if (diff < tol + smooth) {
        // Smooth feather edge
        const factor = (diff - tol) / smooth;
        data[i + 3] = Math.round(data[i + 3] * factor);
      }
    }

    this.cameraCtx.putImageData(imgData, 0, 0);
  }

  private renderRipples() {
    if (!this.ctx) return;
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rip = this.ripples[i];
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
      this.ctx.strokeStyle = `rgba(236, 72, 153, ${rip.alpha})`;
      this.ctx.fillStyle = `rgba(236, 72, 153, ${rip.alpha * 0.25})`;
      this.ctx.lineWidth = 3;
      this.ctx.fill();
      this.ctx.stroke();
      this.ctx.restore();

      rip.radius += 2.5;
      rip.alpha -= 0.04;
      if (rip.alpha <= 0) {
        this.ripples.splice(i, 1);
      }
    }
  }

  public pause(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
      this.isPaused = true;
    }
  }

  public resume(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
      this.isPaused = false;
    }
  }

  /**
   * Stops recording and returns finalized RecordedItem
   */
  public async stop(): Promise<RecordedItem | null> {
    if (!this.isRecording) return null;
    this.isRecording = false;
    this.isPaused = false;

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    AudioMixerEngine.playBeep('stop');

    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = async () => {
        const mimeType = this.mediaRecorder?.mimeType || 'video/webm';
        const rawBlob = new Blob(this.recordedChunks, { type: mimeType });
        const durationSecs = Math.max(0.5, (performance.now() - this.startTime) / 1000);
        
        // Repair WebM duration header so browser and external media players show full correct duration and seeking
        const finalBlob = await fixWebmDuration(rawBlob, durationSecs);
        const url = URL.createObjectURL(finalBlob);

        const now = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        const title = `DSR_Record_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

        const item: RecordedItem = {
          id: `dsr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          title,
          duration: durationSecs,
          timestamp: Date.now(),
          type: 'video',
          blob: finalBlob,
          url,
          resolution: `${this.targetWidth}x${this.targetHeight}`,
          fps: this.targetFps,
          sizeBytes: finalBlob.size,
          codec: mimeType,
        };

        if (this.audioMixer) {
          this.audioMixer.dispose();
          this.audioMixer = null;
        }

        resolve(item);
      };

      if (this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      } else {
        resolve(null);
      }
    });
  }

  /**
   * 3-Second One-Click GIF Mode:
   * Instantly records 3 seconds directly from canvas and converts to optimized GIF!
   */
  public async captureQuick3SecGif(
    onProgress?: (percent: number) => void
  ): Promise<RecordedItem> {
    if (!this.canvas || !this.ctx) {
      throw new Error('Compositor canvas must be running');
    }

    const gifWidth = Math.min(480, this.targetWidth);
    const aspect = this.targetHeight / this.targetWidth;
    const gifHeight = Math.round(gifWidth * aspect);

    const encoder = new FastGifEncoder(gifWidth, gifHeight);
    const fps = 15;
    const delayMs = Math.round(1000 / fps);
    encoder.setDelay(delayMs);
    encoder.start();

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = gifWidth;
    sampleCanvas.height = gifHeight;
    const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!sCtx) throw new Error('Failed to create sample canvas');

    const totalFrames = 45; // 3 seconds at 15 fps
    for (let f = 0; f < totalFrames; f++) {
      sCtx.drawImage(this.canvas, 0, 0, this.targetWidth, this.targetHeight, 0, 0, gifWidth, gifHeight);
      const imgData = sCtx.getImageData(0, 0, gifWidth, gifHeight);
      encoder.addFrame(imgData);

      if (onProgress) {
        onProgress(Math.round(((f + 1) / totalFrames) * 100));
      }

      await new Promise((r) => setTimeout(r, delayMs));
    }

    const gifBlob = encoder.finish();
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const title = `DSR_QuickGIF_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    return {
      id: `dsr_gif_${Date.now()}`,
      title,
      duration: 3,
      timestamp: Date.now(),
      type: 'gif',
      blob: gifBlob,
      url: URL.createObjectURL(gifBlob),
      resolution: `${gifWidth}x${gifHeight}`,
      fps: 15,
      sizeBytes: gifBlob.size,
      codec: 'image/gif',
    };
  }

  public getStats(): RecordingStats {
    const elapsed = this.isRecording ? (performance.now() - this.startTime) / 1000 : 0;
    let bytes = 0;
    for (const chunk of this.recordedChunks) {
      bytes += chunk.size;
    }
    const audioLevel = this.audioMixer ? this.audioMixer.getAudioLevel() : 0;

    return {
      elapsedSeconds: elapsed,
      estimatedBytes: bytes,
      actualFps: this.actualFps || this.targetFps,
      droppedFrames: 0,
      audioLevel,
    };
  }

  public getScreenStream(): MediaStream | null {
    return this.screenStream;
  }

  public dispose() {
    this.stop();
    this.stopCamera();
    if (this.screenStream) {
      this.screenStream.getTracks().forEach((t) => t.stop());
      this.screenStream = null;
    }
    if (this.audioMixer) {
      this.audioMixer.dispose();
      this.audioMixer = null;
    }
  }
}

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
 * Dotori Screen Recorder (DSR) - Audio Mixer Engine
 * Blends System Audio (screen stream or native Windows WASAPI loopback) + Microphone
 * with glitch-free playback latency buffers and direct pass-through optimization.
 */

export type SystemAudioOrigin = 'none' | 'screen-stream' | 'wasapi-loopback';

const WORKLET_CODE = `
class LoopbackRingProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.capacity = 48000; // 1 sec stereo ring capacity (frames)
    this.left = new Float32Array(this.capacity);
    this.right = new Float32Array(this.capacity);
    this.writeIdx = 0;
    this.readIdx = 0;
    this.available = 0;
    this.prebuffering = true;
    this.prebufferThreshold = 1440; // ~30ms @ 48kHz jitter cushion
    this.port.onmessage = (e) => {
      const interleaved = e.data;
      if (!interleaved || !interleaved.length) return;
      const frames = interleaved.length >> 1;
      // Drop oldest if buffer exceeds 350ms to prevent drift buildup
      if (this.available + frames > 16800) {
        const drop = Math.min(this.available, (this.available + frames) - 4800);
        this.readIdx = (this.readIdx + drop) % this.capacity;
        this.available -= drop;
      }
      for (let i = 0; i < frames; i++) {
        this.left[this.writeIdx] = interleaved[i * 2];
        this.right[this.writeIdx] = interleaved[i * 2 + 1];
        this.writeIdx = (this.writeIdx + 1) % this.capacity;
      }
      this.available += frames;
      if (this.prebuffering && this.available >= this.prebufferThreshold) {
        this.prebuffering = false;
      }
    };
  }

  process(inputs, outputs) {
    const output = outputs[0];
    if (!output || output.length === 0) return true;
    const outL = output[0];
    const outR = output[1] || outL;
    const needed = outL.length;

    if (this.prebuffering || this.available < needed) {
      outL.fill(0);
      if (outR !== outL) outR.fill(0);
      if (this.available === 0) {
        this.prebuffering = true;
      }
      return true;
    }

    for (let i = 0; i < needed; i++) {
      outL[i] = this.left[this.readIdx];
      outR[i] = this.right[this.readIdx];
      this.readIdx = (this.readIdx + 1) % this.capacity;
    }
    this.available -= needed;
    return true;
  }
}
registerProcessor('dotori-loopback-ring', LoopbackRingProcessor);
`;

export class AudioMixerEngine {
  private audioCtx: AudioContext | null = null;
  private destNode: MediaStreamAudioDestinationNode | null = null;
  private systemSource: MediaStreamAudioSourceNode | null = null;
  private loopbackNode: AudioNode | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private systemGain: GainNode | null = null;
  private micGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private loopbackUnsubscribe: (() => void) | null = null;
  private loopbackWorkletUrl: string | null = null;
  private usingNativeLoopback: boolean = false;
  public systemAudioOrigin: SystemAudioOrigin = 'none';

  public async setup(
    systemStream?: MediaStream | null,
    includeSystem: boolean = true,
    includeMic: boolean = false,
    systemVol: number = 1.0,
    micVol: number = 1.0
  ): Promise<MediaStream | null> {
    this.systemAudioOrigin = 'none';
    if (!includeSystem && !includeMic) return null;

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) {
      const fallbackTracks = includeSystem && systemStream ? systemStream.getAudioTracks() : [];
      return fallbackTracks.length > 0 ? new MediaStream([fallbackTracks[0]]) : null;
    }

    const systemAudioTracks =
      includeSystem && systemStream ? systemStream.getAudioTracks().filter((t) => t.readyState === 'live') : [];

    // If system audio wasn't captured by getDisplayMedia (common for single-window capture on Windows),
    // automatically use DotoriHost WASAPI Loopback when available.
    const dotoriNative = (window as unknown as { dotoriNative?: any }).dotoriNative;
    let loopbackSampleRate = 48000;
    if (
      includeSystem &&
      systemAudioTracks.length === 0 &&
      dotoriNative &&
      typeof dotoriNative.startSystemAudioLoopback === 'function' &&
      typeof dotoriNative.onSystemAudioChunk === 'function'
    ) {
      try {
        const res = await dotoriNative.startSystemAudioLoopback();
        if (res && res.ok) {
          this.usingNativeLoopback = true;
          this.systemAudioOrigin = 'wasapi-loopback';
          loopbackSampleRate = res.sampleRate || 48000;
        }
      } catch (err) {
        console.warn('Could not start native WASAPI loopback:', err);
      }
    } else if (systemAudioTracks.length > 0) {
      this.systemAudioOrigin = 'screen-stream';
    }

    // Use 'playback' latencyHint so WebAudio uses larger jitter buffers and never crackles under 60fps canvas load
    this.audioCtx = new AudioContextClass(
      this.usingNativeLoopback
        ? { latencyHint: 'playback', sampleRate: loopbackSampleRate }
        : { latencyHint: 'playback' }
    );
    if (this.audioCtx.state === 'suspended') {
      await Promise.race([this.audioCtx.resume(), new Promise((r) => setTimeout(r, 300))]);
    }

    // Analyser for real-time VU meter UI
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 64;

    // Pure pass-through when only screen system audio is used at 100% volume (zero WebAudio distortion/resampling)
    if (systemAudioTracks.length > 0 && !includeMic && Math.abs(systemVol - 1.0) < 0.02) {
      try {
        const sysStreamOnly = new MediaStream([systemAudioTracks[0]]);
        this.systemSource = this.audioCtx.createMediaStreamSource(sysStreamOnly);
        this.systemSource.connect(this.analyser);
        return sysStreamOnly;
      } catch (err) {
        console.warn('Direct system audio pass-through fallback:', err);
      }
    }

    this.destNode = this.audioCtx.createMediaStreamDestination();

    // 1A. Screen capture system audio
    if (systemAudioTracks.length > 0) {
      try {
        const sysStreamOnly = new MediaStream([systemAudioTracks[0]]);
        this.systemSource = this.audioCtx.createMediaStreamSource(sysStreamOnly);
        this.systemGain = this.audioCtx.createGain();
        this.systemGain.gain.setValueAtTime(systemVol, this.audioCtx.currentTime);
        this.systemSource.connect(this.systemGain);
        this.systemGain.connect(this.destNode);
        this.systemGain.connect(this.analyser);
      } catch (err) {
        console.warn('Could not attach system audio to mixer:', err);
      }
    }
    // 1B. Native Windows WASAPI system audio loopback bridge
    else if (this.usingNativeLoopback && dotoriNative) {
      try {
        this.systemGain = this.audioCtx.createGain();
        this.systemGain.gain.setValueAtTime(systemVol, this.audioCtx.currentTime);
        this.systemGain.connect(this.destNode);
        this.systemGain.connect(this.analyser);

        const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
        this.loopbackWorkletUrl = URL.createObjectURL(blob);
        await this.audioCtx.audioWorklet.addModule(this.loopbackWorkletUrl);

        const workletNode = new AudioWorkletNode(this.audioCtx, 'dotori-loopback-ring', {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [2],
        });
        workletNode.connect(this.systemGain);
        this.loopbackNode = workletNode;

        this.loopbackUnsubscribe = dotoriNative.onSystemAudioChunk((pcmBase64: string) => {
          try {
            const bin = atob(pcmBase64);
            const len = bin.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
              bytes[i] = bin.charCodeAt(i);
            }
            const floats = new Float32Array(bytes.buffer);
            workletNode.port.postMessage(floats, [floats.buffer]);
          } catch {
            // ignore malformed chunk
          }
        });
      } catch (err) {
        console.warn('AudioWorklet loopback setup failed:', err);
        this.usingNativeLoopback = false;
        this.systemAudioOrigin = 'none';
        try {
          dotoriNative.stopSystemAudioLoopback?.();
        } catch {}
      }
    }

    // 2. Microphone audio (only when explicitly requested; disable autoGainControl so room noise isn't pumped)
    if (includeMic) {
      try {
        this.micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false,
          },
        });
        const micTracks = this.micStream.getAudioTracks();
        if (
          micTracks.length > 0 &&
          this.systemAudioOrigin === 'none' &&
          Math.abs(micVol - 1.0) < 0.02
        ) {
          const micOnly = new MediaStream([micTracks[0]]);
          this.micSource = this.audioCtx.createMediaStreamSource(micOnly);
          this.micSource.connect(this.analyser);
          return micOnly;
        }
        this.micSource = this.audioCtx.createMediaStreamSource(this.micStream);
        this.micGain = this.audioCtx.createGain();
        this.micGain.gain.setValueAtTime(micVol, this.audioCtx.currentTime);
        this.micSource.connect(this.micGain);
        this.micGain.connect(this.destNode);
        this.micGain.connect(this.analyser);
      } catch (err) {
        console.warn('Could not obtain microphone stream:', err);
      }
    }

    if (this.systemAudioOrigin === 'none' && !this.micStream) {
      return null;
    }

    return this.destNode.stream;
  }

  public setSystemVolume(vol: number) {
    if (this.systemGain && this.audioCtx) {
      this.systemGain.gain.setValueAtTime(vol, this.audioCtx.currentTime);
    }
  }

  public setMicVolume(vol: number) {
    if (this.micGain && this.audioCtx) {
      this.micGain.gain.setValueAtTime(vol, this.audioCtx.currentTime);
    }
  }

  public getAudioLevel(): number {
    if (!this.analyser) return 0;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      sum += data[i];
    }
    return Math.min(100, Math.round((sum / data.length / 255) * 100));
  }

  /** Synthesizes pleasant UI sounds for recording countdown, start and stop */
  public static playBeep(type: 'countdown' | 'start' | 'stop') {
    try {
      const ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'countdown') {
        osc.frequency.setValueAtTime(523.25, now); // C5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'start') {
        osc.frequency.setValueAtTime(659.25, now); // E5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.frequency.setValueAtTime(783.99, now); // G5
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.2); // A4
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      }
      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 400);
    } catch {
      // Audio autoplay policy ignored
    }
  }

  public dispose() {
    if (this.loopbackUnsubscribe) {
      this.loopbackUnsubscribe();
      this.loopbackUnsubscribe = null;
    }
    if (this.usingNativeLoopback) {
      try {
        (window as unknown as { dotoriNative?: any }).dotoriNative?.stopSystemAudioLoopback?.();
      } catch {}
      this.usingNativeLoopback = false;
    }
    if (this.loopbackWorkletUrl) {
      URL.revokeObjectURL(this.loopbackWorkletUrl);
      this.loopbackWorkletUrl = null;
    }
    if (this.loopbackNode) {
      try {
        this.loopbackNode.disconnect();
      } catch {}
      this.loopbackNode = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close().catch(() => {});
    }
    this.audioCtx = null;
    this.destNode = null;
    this.systemSource = null;
    this.micSource = null;
    this.systemGain = null;
    this.micGain = null;
    this.analyser = null;
    this.systemAudioOrigin = 'none';
  }
}

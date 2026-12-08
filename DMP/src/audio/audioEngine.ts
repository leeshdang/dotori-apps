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

export const EQ_FREQUENCIES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

export type PresetName =
  | 'normal'
  | 'bassBoost'
  | 'rock'
  | 'pop'
  | 'jazz'
  | 'classic'
  | 'vocalBoost'
  | 'electronic'
  | 'acoustic'
  | 'hipHop'
  | 'custom';

export const EQ_PRESETS: Record<PresetName, number[]> = {
  normal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  bassBoost: [7, 6, 5, 3, 1, 0, 0, 0, 0, 0],
  rock: [4, 3, 2, 0, -1, 1, 3, 4, 4, 3],
  pop: [-1, 1, 3, 4, 4, 3, 1, 0, 2, 2],
  jazz: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3],
  classic: [4, 3, 2, 2, -1, -1, 0, 2, 3, 3],
  vocalBoost: [-2, -2, -1, 1, 4, 4, 3, 1, 0, -1],
  electronic: [5, 4, 2, 0, -2, 2, 1, 3, 4, 5],
  acoustic: [3, 2, 1, 1, 1, 1, 2, 3, 3, 2],
  hipHop: [6, 5, 3, 1, -1, -1, 1, 2, 3, 3],
  custom: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  url: string;
  cover?: string;
  lyrics?: string;
  syncedLyrics?: Array<{ time: number; text: string }>;
  fileName?: string;
  filePath?: string;
}

export class AudioEngine {
  private static instance: AudioEngine;
  public audio: HTMLAudioElement;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  public analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;

  // 1. Equalizer
  public isEqEnabled: boolean = true;
  public currentPreset: PresetName = 'normal';
  public bandGains: number[] = [...EQ_PRESETS.normal];
  public bassGain: number = 0;
  public midGain: number = 0;
  public trebleGain: number = 0;

  // 2. Vocal Remover (Karaoke MR)
  public isVocalRemoverEnabled: boolean = false;
  private splitterNode: ChannelSplitterNode | null = null;
  private mergerNode: ChannelMergerNode | null = null;
  private inverterGain: GainNode | null = null;
  private vocalRemoverDryGain: GainNode | null = null;
  private vocalRemoverWetGain: GainNode | null = null;

  // 3. Crossfade
  public isCrossfadeEnabled: boolean = false;
  public crossfadeSeconds: number = 3;
  private isFading: boolean = false;

  // 4. Pitch Shifter (Key Control)
  public isPitchShiftEnabled: boolean = false;
  public pitchSemitones: number = 0; // -6 to +6
  public basePlaybackRate: number = 1.0;

  // 5. Volume Normalizer (DynamicsCompressor)
  public isNormalizerEnabled: boolean = false;
  private compressorNode: DynamicsCompressorNode | null = null;
  private compressorBypassGain: GainNode | null = null;
  private compressorActiveGain: GainNode | null = null;

  // 6. 3D Spatial Virtualizer
  public isVirtualizerEnabled: boolean = false;
  public spatialDepth: number = 0.5; // 0.0 to 1.0
  private convolverNode: ConvolverNode | null = null;
  private reverbWetGain: GainNode | null = null;
  private reverbDryGain: GainNode | null = null;

  // A-B Repeat
  public loopA: number | null = null;
  public loopB: number | null = null;
  public isLoopActive: boolean = false;

  private isInitialized: boolean = false;

  private constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.audio.crossOrigin = 'anonymous';

    // Hook loop checking
    this.audio.addEventListener('timeupdate', () => {
      if (this.isLoopActive && this.loopA !== null && this.loopB !== null) {
        if (this.audio.currentTime >= this.loopB) {
          this.audio.currentTime = this.loopA;
        }
      }
    });
  }

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  public initContext(): void {
    if (this.isInitialized) return;

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();

      this.sourceNode = this.audioCtx.createMediaElementSource(this.audio);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;
      this.masterGain = this.audioCtx.createGain();

      // A. Create 10-Band EQ filters
      this.filters = EQ_FREQUENCIES.map((freq, index) => {
        const filter = this.audioCtx!.createBiquadFilter();
        if (index === 0) {
          filter.type = 'lowshelf';
        } else if (index === EQ_FREQUENCIES.length - 1) {
          filter.type = 'highshelf';
        } else {
          filter.type = 'peaking';
          filter.Q.value = 1.4;
        }
        filter.frequency.value = freq;
        filter.gain.value = this.bandGains[index] || 0;
        return filter;
      });

      // Chain source -> filters
      let currentOutput: AudioNode = this.sourceNode;
      for (const filter of this.filters) {
        currentOutput.connect(filter);
        currentOutput = filter;
      }
      const postEqNode = currentOutput;

      // B. Vocal Remover Sub-network (L - R center cancel)
      this.splitterNode = this.audioCtx.createChannelSplitter(2);
      this.mergerNode = this.audioCtx.createChannelMerger(2);
      this.inverterGain = this.audioCtx.createGain();
      this.inverterGain.gain.value = -1; // Invert Right channel

      const leftGain = this.audioCtx.createGain();
      const rightInverted = this.audioCtx.createGain();
      const vocalCanceledSum = this.audioCtx.createGain();

      postEqNode.connect(this.splitterNode);
      this.splitterNode.connect(leftGain, 0); // L
      this.splitterNode.connect(this.inverterGain, 1); // R
      this.inverterGain.connect(rightInverted);

      leftGain.connect(vocalCanceledSum);
      rightInverted.connect(vocalCanceledSum);

      this.vocalRemoverWetGain = this.audioCtx.createGain();
      this.vocalRemoverDryGain = this.audioCtx.createGain();

      this.vocalRemoverWetGain.gain.value = this.isVocalRemoverEnabled ? 1 : 0;
      this.vocalRemoverDryGain.gain.value = this.isVocalRemoverEnabled ? 0 : 1;

      vocalCanceledSum.connect(this.vocalRemoverWetGain);
      postEqNode.connect(this.vocalRemoverDryGain);

      const postVocalNode = this.audioCtx.createGain();
      this.vocalRemoverWetGain.connect(postVocalNode);
      this.vocalRemoverDryGain.connect(postVocalNode);

      // C. Normalizer (DynamicsCompressor)
      this.compressorNode = this.audioCtx.createDynamicsCompressor();
      this.compressorNode.threshold.value = -24;
      this.compressorNode.knee.value = 30;
      this.compressorNode.ratio.value = 12;
      this.compressorNode.attack.value = 0.003;
      this.compressorNode.release.value = 0.25;

      this.compressorActiveGain = this.audioCtx.createGain();
      this.compressorBypassGain = this.audioCtx.createGain();

      this.compressorActiveGain.gain.value = this.isNormalizerEnabled ? 1 : 0;
      this.compressorBypassGain.gain.value = this.isNormalizerEnabled ? 0 : 1;

      postVocalNode.connect(this.compressorNode);
      this.compressorNode.connect(this.compressorActiveGain);
      postVocalNode.connect(this.compressorBypassGain);

      const postCompressorNode = this.audioCtx.createGain();
      this.compressorActiveGain.connect(postCompressorNode);
      this.compressorBypassGain.connect(postCompressorNode);

      // D. 3D Spatial Virtualizer (Synthetic Concert Hall Impulse Response)
      this.convolverNode = this.audioCtx.createConvolver();
      this.convolverNode.buffer = this.createSyntheticImpulseResponse(this.audioCtx);

      this.reverbDryGain = this.audioCtx.createGain();
      this.reverbWetGain = this.audioCtx.createGain();

      this.updateVirtualizerGains();

      postCompressorNode.connect(this.reverbDryGain);
      postCompressorNode.connect(this.convolverNode);
      this.convolverNode.connect(this.reverbWetGain);

      const postSpatialNode = this.audioCtx.createGain();
      this.reverbDryGain.connect(postSpatialNode);
      this.reverbWetGain.connect(postSpatialNode);

      // E. Master Output
      postSpatialNode.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);

      this.isInitialized = true;
    } catch (err) {
      console.warn('AudioContext initialization error:', err);
    }
  }

  // Generate a lush stereo impulse response for 3D Concert Hall acoustic virtualization
  private createSyntheticImpulseResponse(ctx: AudioContext): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * 2.2); // 2.2 seconds decay
    const decay = 2.0;
    const buffer = ctx.createBuffer(2, length, rate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const t = i / rate;
      const factor = Math.exp(-t * decay);
      left[i] = (Math.random() * 2 - 1) * factor;
      right[i] = (Math.random() * 2 - 1) * factor;
    }
    return buffer;
  }

  public async resumeContext(): Promise<void> {
    if (!this.audioCtx) {
      this.initContext();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }
  }

  // --- 1. Equalizer Methods ---
  public setPreset(preset: PresetName): void {
    this.currentPreset = preset;
    const targetGains = EQ_PRESETS[preset];
    if (targetGains) {
      this.bandGains = [...targetGains];
      this.syncFilters();
      this.calculate3BandFrom10();
    }
  }

  public setBandGain(index: number, gain: number): void {
    if (index >= 0 && index < this.bandGains.length) {
      this.bandGains[index] = gain;
      this.currentPreset = 'custom';
      this.syncFilters();
      this.calculate3BandFrom10();
    }
  }

  public set3Band(bass: number, mid: number, treble: number): void {
    this.bassGain = bass;
    this.midGain = mid;
    this.trebleGain = treble;
    this.currentPreset = 'custom';

    this.bandGains[0] = Math.round(bass * 1.1);
    this.bandGains[1] = Math.round(bass * 1.0);
    this.bandGains[2] = Math.round(bass * 0.8);
    this.bandGains[3] = Math.round(bass * 0.5);

    this.bandGains[4] = Math.round(mid * 0.9);
    this.bandGains[5] = Math.round(mid * 1.0);
    this.bandGains[6] = Math.round(mid * 0.9);

    this.bandGains[7] = Math.round(treble * 0.6);
    this.bandGains[8] = Math.round(treble * 1.0);
    this.bandGains[9] = Math.round(treble * 1.1);

    this.syncFilters();
  }

  private calculate3BandFrom10(): void {
    this.bassGain = Math.round((this.bandGains[0] + this.bandGains[1] + this.bandGains[2]) / 3);
    this.midGain = Math.round((this.bandGains[4] + this.bandGains[5] + this.bandGains[6]) / 3);
    this.trebleGain = Math.round((this.bandGains[7] + this.bandGains[8] + this.bandGains[9]) / 3);
  }

  public setEqEnabled(enabled: boolean): void {
    this.isEqEnabled = enabled;
    this.syncFilters();
  }

  private syncFilters(): void {
    if (!this.filters.length) return;
    this.filters.forEach((filter, idx) => {
      filter.gain.value = this.isEqEnabled ? this.bandGains[idx] : 0;
    });
  }

  public resetEq(): void {
    this.setPreset('normal');
  }

  // --- 2. Vocal Remover (Karaoke MR) ---
  public setVocalRemoverEnabled(enabled: boolean): void {
    this.isVocalRemoverEnabled = enabled;
    if (this.vocalRemoverWetGain && this.vocalRemoverDryGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.vocalRemoverWetGain.gain.setValueAtTime(enabled ? 1 : 0, now);
      this.vocalRemoverDryGain.gain.setValueAtTime(enabled ? 0 : 1, now);
    }
  }

  // --- 3. Crossfade ---
  public setCrossfadeEnabled(enabled: boolean): void {
    this.isCrossfadeEnabled = enabled;
  }

  public setCrossfadeSeconds(sec: number): void {
    this.crossfadeSeconds = Math.max(1, Math.min(10, sec));
  }

  public async fadeOut(duration?: number): Promise<void> {
    if (!this.isCrossfadeEnabled || !this.audioCtx || !this.masterGain) {
      this.audio.pause();
      return;
    }
    const fadeDuration = duration || this.crossfadeSeconds;
    this.isFading = true;
    const now = this.audioCtx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.01, now + fadeDuration);

    return new Promise((resolve) => {
      setTimeout(() => {
        this.audio.pause();
        this.isFading = false;
        resolve();
      }, fadeDuration * 1000);
    });
  }

  public fadeIn(targetVolume: number = 0.85, duration?: number): void {
    if (!this.isCrossfadeEnabled || !this.audioCtx || !this.masterGain) {
      this.setVolume(targetVolume);
      return;
    }
    const fadeDuration = duration || this.crossfadeSeconds;
    const now = this.audioCtx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.01, now);
    this.masterGain.gain.linearRampToValueAtTime(targetVolume, now + fadeDuration);
  }

  // --- 4. Pitch Shifter (Key) ---
  public setPitchShiftEnabled(enabled: boolean): void {
    this.isPitchShiftEnabled = enabled;
    this.applyPitchAndSpeed();
  }

  public setPitchSemitones(semitones: number): void {
    this.pitchSemitones = Math.max(-6, Math.min(6, semitones));
    this.applyPitchAndSpeed();
  }

  public setPlaybackRate(rate: number): void {
    this.basePlaybackRate = rate;
    this.applyPitchAndSpeed();
  }

  private applyPitchAndSpeed(): void {
    if (this.isPitchShiftEnabled && this.pitchSemitones !== 0) {
      // Key transpose factor: 2^(semitones / 12)
      const pitchRatio = Math.pow(2, this.pitchSemitones / 12);
      this.audio.preservesPitch = false;
      this.audio.playbackRate = this.basePlaybackRate * pitchRatio;
    } else {
      this.audio.preservesPitch = true;
      this.audio.playbackRate = this.basePlaybackRate;
    }
  }

  // --- 5. Volume Normalizer ---
  public setNormalizerEnabled(enabled: boolean): void {
    this.isNormalizerEnabled = enabled;
    if (this.compressorActiveGain && this.compressorBypassGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.compressorActiveGain.gain.setValueAtTime(enabled ? 1 : 0, now);
      this.compressorBypassGain.gain.setValueAtTime(enabled ? 0 : 1, now);
    }
  }

  // --- 6. 3D Spatial Virtualizer ---
  public setVirtualizerEnabled(enabled: boolean): void {
    this.isVirtualizerEnabled = enabled;
    this.updateVirtualizerGains();
  }

  public setSpatialDepth(depth: number): void {
    this.spatialDepth = Math.max(0, Math.min(1, depth));
    this.updateVirtualizerGains();
  }

  private updateVirtualizerGains(): void {
    if (this.reverbDryGain && this.reverbWetGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      if (this.isVirtualizerEnabled) {
        const wet = this.spatialDepth * 0.7;
        const dry = 1.0 - this.spatialDepth * 0.3;
        this.reverbWetGain.gain.setValueAtTime(wet, now);
        this.reverbDryGain.gain.setValueAtTime(dry, now);
      } else {
        this.reverbWetGain.gain.setValueAtTime(0, now);
        this.reverbDryGain.gain.setValueAtTime(1, now);
      }
    }
  }

  // Master Volume & Loop Controls
  public setVolume(val: number): void {
    this.audio.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.audioCtx && !this.isFading) {
      this.masterGain.gain.setValueAtTime(this.audio.volume, this.audioCtx.currentTime);
    }
  }

  public setLoopA(time?: number): void {
    this.loopA = time !== undefined ? time : this.audio.currentTime;
    if (this.loopB !== null && this.loopA >= this.loopB) {
      this.loopB = null;
      this.isLoopActive = false;
    }
  }

  public setLoopB(time?: number): void {
    const cur = time !== undefined ? time : this.audio.currentTime;
    if (this.loopA !== null && cur > this.loopA) {
      this.loopB = cur;
      this.isLoopActive = true;
    }
  }

  public clearLoop(): void {
    this.loopA = null;
    this.loopB = null;
    this.isLoopActive = false;
  }

  public updateMediaSession(
    track: Track,
    onPlay: () => void,
    onPause: () => void,
    onPrev: () => void,
    onNext: () => void
  ): void {
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist || 'Dotori MP3 Player',
          album: track.album || 'DMP Audio',
          artwork: track.cover
            ? [
                { src: track.cover, sizes: '96x96', type: 'image/png' },
                { src: track.cover, sizes: '256x256', type: 'image/png' },
                { src: track.cover, sizes: '512x512', type: 'image/png' },
              ]
            : [{ src: './icon.png', sizes: '512x512', type: 'image/png' }],
        });

        navigator.mediaSession.setActionHandler('play', onPlay);
        navigator.mediaSession.setActionHandler('pause', onPause);
        navigator.mediaSession.setActionHandler('previoustrack', onPrev);
        navigator.mediaSession.setActionHandler('nexttrack', onNext);
        navigator.mediaSession.setActionHandler('seekto', (details) => {
          if (details.seekTime !== undefined && details.seekTime !== null) {
            this.audio.currentTime = details.seekTime;
          }
        });
      } catch (e) {
        console.warn('MediaSession handler error:', e);
      }
    }
  }
}

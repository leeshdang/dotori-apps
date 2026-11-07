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

// Sample video generator, BGM synthesizers and Template presets for DVE
import { TemplatePreset, VideoClip } from '../types';

/**
 * Creates a synthetic demo video blob using an offscreen canvas and MediaRecorder.
 * This ensures the user can immediately try DVE features without needing to upload a file first.
 */
export async function createProceduralDemoVideo(
  title: string = 'Dotori Shorts Demo',
  durationSec: number = 6
): Promise<{ url: string; duration: number }> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1280; // 9:16 vertical shorts
  const ctx = canvas.getContext('2d')!;

  const fps = 30;
  const totalFrames = durationSec * fps;
  const stream = canvas.captureStream(fps);

  let mimeType = 'video/webm;codecs=vp9';
  if (!MediaRecorder.isTypeSupported(mimeType)) {
    mimeType = 'video/webm';
  }
  if (!MediaRecorder.isTypeSupported(mimeType)) {
    mimeType = '';
  }

  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  const chunks: Blob[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return new Promise((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      resolve({ url, duration: durationSec });
    };

    recorder.start();

    let frame = 0;
    const interval = setInterval(() => {
      if (frame >= totalFrames) {
        clearInterval(interval);
        recorder.stop();
        return;
      }

      const t = frame / fps;
      // Draw energetic dynamic background
      const grad = ctx.createLinearGradient(0, 0, 720, 1280);
      const hue1 = (frame * 1.5) % 360;
      const hue2 = (hue1 + 90) % 360;
      grad.addColorStop(0, `hsl(${hue1}, 80%, 25%)`);
      grad.addColorStop(0.5, `hsl(${hue2}, 70%, 15%)`);
      grad.addColorStop(1, `#090a10`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 1280);

      // Draw floating geometric particles
      for (let i = 0; i < 15; i++) {
        const x = (Math.sin(t + i) * 0.4 + 0.5) * 720;
        const y = ((t * 80 + i * 90) % 1300) - 50;
        const r = 20 + Math.sin(t * 2 + i) * 15;

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${(hue1 + i * 20) % 360}, 90%, 65%, 0.4)`;
        ctx.fill();
      }

      // Draw Center Acorn / Logo Badge
      ctx.save();
      ctx.translate(360, 520);
      const scale = 1 + Math.sin(t * 4) * 0.05;
      ctx.scale(scale, scale);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.roundRect(-180, -180, 360, 360, 48);
      ctx.fill();

      ctx.font = 'bold 96px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('🌰', 0, -30);

      ctx.font = 'bold 44px Pretendard, sans-serif';
      ctx.fillStyle = '#f472b6';
      ctx.fillText('Dotori Video', 0, 60);

      ctx.font = '600 24px Pretendard, sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('Shorts & Reels Editor', 0, 110);
      ctx.restore();

      // Timecode
      ctx.font = '700 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`00:0${t.toFixed(1)} / 00:0${durationSec}.0`, 360, 950);

      ctx.font = '500 24px Pretendard, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`✨ ${title}`, 360, 1020);

      frame++;
    }, 1000 / fps);
  });
}

/**
 * Procedural BGM synthesizer using Web Audio API.
 * Generates rhythmic loops into an audio Blob URL.
 */
export function generateSyntheticAudioTrack(
  style: 'lofi' | 'upbeat' | 'synthwave',
  durationSec: number = 10
): Promise<string> {
  const sampleRate = 44100;
  const numFrames = sampleRate * durationSec;
  const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)({
    sampleRate,
  });
  const buffer = audioCtx.createBuffer(2, numFrames, sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  // Simple algorithmic music synth
  const baseFreq = style === 'lofi' ? 220 : style === 'upbeat' ? 330 : 165;
  const tempo = style === 'upbeat' ? 2.2 : 1.5;

  for (let i = 0; i < numFrames; i++) {
    const t = i / sampleRate;
    const beat = Math.floor(t * tempo) % 4;
    const chord = [0, 4, 7, 11][beat];
    const freq = baseFreq * Math.pow(2, chord / 12);

    // Melody osc
    const melody = Math.sin(2 * Math.PI * freq * t) * 0.15 * Math.exp(-((t * tempo) % 1) * 2);

    // Bass kick on beat 0 and 2
    const beatFrac = (t * tempo) % 1;
    const kick = (beat === 0 || beat === 2) && beatFrac < 0.15 ? Math.sin(2 * Math.PI * 65 * beatFrac) * (1 - beatFrac / 0.15) * 0.4 : 0;

    // Hi-hat noise on every half beat
    const hatFrac = (t * tempo * 2) % 1;
    const hat = hatFrac < 0.05 ? (Math.random() * 2 - 1) * 0.08 * (1 - hatFrac / 0.05) : 0;

    const val = melody + kick + hat;
    left[i] = val;
    right[i] = val * 0.9 + (Math.sin(2 * Math.PI * (freq * 1.01) * t) * 0.1);
  }

  // Convert AudioBuffer to WAV Blob
  return new Promise((resolve) => {
    const wavBlob = audioBufferToWavBlob(buffer);
    resolve(URL.createObjectURL(wavBlob));
  });
}

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const numSamples = buffer.length;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;
  const bufferSize = 44 + dataSize;
  const arrayBuffer = new ArrayBuffer(bufferSize);
  const view = new DataView(arrayBuffer);

  function writeString(offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let i = 0; i < numChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      let sample = channels[channel][i];
      sample = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: 'tpl_vlog_daily',
    name: '감성 브이로그 (Daily Vlog)',
    badge: '인기',
    category: 'Vlog',
    iconName: 'Coffee',
    description: '따뜻한 파스텔 톤과 감성 타이포그래피로 일상을 기록하는 브이로그 템플릿',
    aspectRatio: '9:16',
    speed: 1.0,
    filter: 'pastel',
    sampleSubtitles: [
      { text: '오늘의 조용한 하루 ☕️', start: 0.5, end: 3.0, animation: 'fade' },
      { text: '나를 위한 소소한 힐링 타임 ✨', start: 3.2, end: 5.8, animation: 'slide_up' },
    ],
    stickerPreset: { content: '☕️', name: 'Coffee' },
    bgmName: 'Lo-Fi Chill Beat',
  },
  {
    id: 'tpl_dance_shorts',
    name: '숏폼 댄스 챌린지 (Dance Challenge)',
    badge: 'HOT',
    category: 'Shorts',
    iconName: 'Zap',
    description: '네온 사이버펑크 무드와 바운스 텍스트로 비트감을 극대화한 댄스 챌린지',
    aspectRatio: '9:16',
    speed: 1.25,
    filter: 'cyberpunk',
    sampleSubtitles: [
      { text: '🔥 DROP THE BEAT!', start: 0.3, end: 2.5, animation: 'pop' },
      { text: '따라해보세요! #DVE챌린지', start: 2.7, end: 5.5, animation: 'neon' },
    ],
    stickerPreset: { content: '⚡️', name: 'Lightning' },
    bgmName: 'Cyber Synthwave',
  },
  {
    id: 'tpl_review_unboxing',
    name: '제품 언박싱 & 리뷰 (Unboxing Review)',
    badge: '추천',
    category: '리뷰',
    iconName: 'PackageCheck',
    description: '선명하고 깔끔한 색감과 타이프라이터 강조 자막으로 신뢰감을 주는 리뷰 프리셋',
    aspectRatio: '9:16',
    speed: 1.0,
    filter: 'vivid',
    sampleSubtitles: [
      { text: '📦 드디어 도착한 신상 언박싱!', start: 0.5, end: 3.0, animation: 'typewriter' },
      { text: '솔직 사용감 & 총평 대공개 ✨', start: 3.2, end: 5.8, animation: 'slide_up' },
    ],
    stickerPreset: { content: '⭐️', name: 'Star' },
    bgmName: 'Upbeat Acoustic',
  },
  {
    id: 'tpl_retro_reels',
    name: '레트로 Y2K 릴스 (Vintage VHS)',
    badge: '트렌드',
    category: '릴스',
    iconName: 'Film',
    description: '노스탤직한 VHS 필름 그레인과 레트로 폰트로 빈티지 감성을 전달',
    aspectRatio: '9:16',
    speed: 0.9,
    filter: 'retro_vhs',
    sampleSubtitles: [
      { text: '📼 그 시절 우리가 좋아했던', start: 0.5, end: 3.2, animation: 'fade' },
      { text: '기억 속 한 페이지 🎧', start: 3.4, end: 5.8, animation: 'bounce' },
    ],
    stickerPreset: { content: '📼', name: 'VHS' },
    bgmName: 'Vintage Lo-fi',
  },
  {
    id: 'tpl_smart_quote',
    name: '1분 지식 & 동기부여 (Smart Quote)',
    badge: '꿀팁',
    category: '정보',
    iconName: 'Lightbulb',
    description: '시네마틱 톤과 굵고 선명한 자막으로 정보 전달력 200% 상승',
    aspectRatio: '9:16',
    speed: 1.0,
    filter: 'cinematic',
    sampleSubtitles: [
      { text: '💡 성공하는 사람들의 1가지 습관', start: 0.5, end: 3.0, animation: 'pop' },
      { text: '지금 바로 실천해보세요!', start: 3.2, end: 5.8, animation: 'typewriter' },
    ],
    stickerPreset: { content: '💡', name: 'Bulb' },
    bgmName: 'Inspirational Piano',
  },
];

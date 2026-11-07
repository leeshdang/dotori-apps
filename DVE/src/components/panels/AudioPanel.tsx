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

import React, { useState, useRef } from 'react';
import {
  Music2,
  Mic,
  Volume2,
  Upload,
  Plus,
  Trash2,
  Play,
  Pause,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { AudioTrack, VideoClip } from '../../types';
import { generateSyntheticAudioTrack } from '../../utils/sampleAssets';

interface AudioPanelProps {
  clip: VideoClip | null;
  audioTracks: AudioTrack[];
  currentTime: number;
  onUpdateClip: (updates: Partial<VideoClip>) => void;
  onAddAudioTrack: (track: AudioTrack) => void;
  onUpdateAudioTrack: (id: string, updates: Partial<AudioTrack>) => void;
  onDeleteAudioTrack: (id: string) => void;
}

export const AudioPanel: React.FC<AudioPanelProps> = ({
  clip,
  audioTracks,
  currentTime,
  onUpdateClip,
  onAddAudioTrack,
  onUpdateAudioTrack,
  onDeleteAudioTrack,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [isGeneratingBgm, setIsGeneratingBgm] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 1. Microphone Voiceover Recording
  const handleStartVoiceover = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const newTrack: AudioTrack = {
          id: `voiceover_${Date.now()}`,
          name: `내 음성 녹음 (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
          url,
          type: 'voiceover',
          startTime: currentTime,
          duration: Math.max(1, recordDuration),
          volume: 1.0,
          fadeIn: 0.2,
          fadeOut: 0.2,
        };
        onAddAudioTrack(newTrack);
        setIsRecording(false);
        setRecordDuration(0);
      };

      mr.start();
      setIsRecording(true);
      setRecordDuration(0);

      recordTimerRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      alert('마이크 접근 권한이 필요합니다.');
      setIsRecording(false);
    }
  };

  const handleStopVoiceover = () => {
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  // 2. Synthesize or Load BGM Presets
  const handleAddSyntheticBgm = async (style: 'lofi' | 'upbeat' | 'synthwave', name: string) => {
    try {
      setIsGeneratingBgm(true);
      const url = await generateSyntheticAudioTrack(style, 12);
      const newTrack: AudioTrack = {
        id: `bgm_${Date.now()}`,
        name: `BGM: ${name}`,
        url,
        type: 'bgm',
        startTime: 0,
        duration: 12,
        volume: 0.6,
        fadeIn: 0.5,
        fadeOut: 1.0,
      };
      onAddAudioTrack(newTrack);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingBgm(false);
    }
  };

  // 3. User Audio File Upload
  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      const newTrack: AudioTrack = {
        id: `audio_${Date.now()}`,
        name: file.name,
        url,
        type: 'bgm',
        startTime: 0,
        duration: audio.duration || 10,
        volume: 0.7,
        fadeIn: 0.5,
        fadeOut: 0.5,
      };
      onAddAudioTrack(newTrack);
    };
  };

  return (
    <div className="space-y-6 text-sm text-gray-200">
      {/* 1. Video Original Volume Control */}
      {clip && (
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-gray-200 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-pink-400" />
              비디오 원본 오디오 음량
            </span>
            <span className="font-mono text-xs text-pink-400">{Math.round(clip.volume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={clip.volume}
            onChange={(e) => onUpdateClip({ volume: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      )}

      {/* 2. Microphone Voiceover Recorder */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-xs text-rose-300 flex items-center gap-1.5">
            <Mic className="w-4 h-4 text-rose-400" />
            마이크 더빙 (보이스오버 녹음)
          </span>
          {isRecording && (
            <span className="text-xs font-mono text-rose-400 font-bold animate-pulse">
              ● 녹음 중: {recordDuration}s
            </span>
          )}
        </div>

        <p className="text-xs text-gray-400">
          영상을 보면서 내 목소리로 나레이션이나 더빙을 즉석에서 녹음하여 삽입합니다.
        </p>

        {isRecording ? (
          <button
            onClick={handleStopVoiceover}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-500/30 transition animate-pulse"
          >
            <div className="w-3 h-3 bg-white rounded-sm" />
            <span>더빙 녹음 중지 & 타임라인에 삽입</span>
          </button>
        ) : (
          <button
            onClick={handleStartVoiceover}
            className="w-full py-2.5 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition"
          >
            <Mic className="w-4 h-4 text-rose-400" />
            <span>현재 재생 위치({currentTime.toFixed(1)}s)부터 더빙 녹음 시작</span>
          </button>
        )}
      </div>

      {/* 3. Preset BGM Synthesizers & Upload */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-xs text-indigo-300 flex items-center gap-1.5">
            <Music2 className="w-4 h-4 text-indigo-400" />
            무료 BGM 음원 라이브러리
          </span>
          <label className="flex items-center gap-1 text-[11px] text-pink-400 hover:text-pink-300 cursor-pointer">
            <Upload className="w-3 h-3" />
            <span>내 오디오 파일</span>
            <input type="file" accept="audio/*" onChange={handleUploadAudio} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            disabled={isGeneratingBgm}
            onClick={() => handleAddSyntheticBgm('lofi', '감성 Lo-Fi 비트')}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition group"
          >
            <p className="font-bold text-xs text-gray-200 group-hover:text-pink-400">☕️ Lo-Fi Chill</p>
            <p className="text-[10px] text-gray-400 mt-0.5">잔잔한 일상 브이로그용</p>
          </button>

          <button
            disabled={isGeneratingBgm}
            onClick={() => handleAddSyntheticBgm('upbeat', '업비트 댄스 비트')}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition group"
          >
            <p className="font-bold text-xs text-gray-200 group-hover:text-pink-400">⚡️ Upbeat Pop</p>
            <p className="text-[10px] text-gray-400 mt-0.5">신나는 숏폼 챌린지용</p>
          </button>

          <button
            disabled={isGeneratingBgm}
            onClick={() => handleAddSyntheticBgm('synthwave', '신스웨이브 80s')}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition group"
          >
            <p className="font-bold text-xs text-gray-200 group-hover:text-pink-400">🌆 Synthwave</p>
            <p className="text-[10px] text-gray-400 mt-0.5">힙한 Y2K / 레트로용</p>
          </button>
        </div>
      </div>

      {/* 4. Active Audio Tracks List & Fade in/out */}
      {audioTracks.length > 0 && (
        <div className="space-y-3">
          <span className="font-semibold text-xs text-gray-400">추가된 오디오 트랙 ({audioTracks.length}개)</span>
          <div className="space-y-2">
            {audioTracks.map((tr) => (
              <div
                key={tr.id}
                className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold uppercase">
                      {tr.type}
                    </span>
                    <span className="font-semibold text-white truncate max-w-[160px]">{tr.name}</span>
                  </div>
                  <button
                    onClick={() => onDeleteAudioTrack(tr.id)}
                    className="p-1 text-gray-400 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Volume Slider */}
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-gray-400 w-16">음량: {Math.round(tr.volume * 100)}%</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={tr.volume}
                    onChange={(e) => onUpdateAudioTrack(tr.id, { volume: parseFloat(e.target.value) })}
                    className="flex-1 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Fade In & Fade Out */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-400">
                  <div className="flex items-center justify-between bg-black/30 px-2 py-1 rounded-lg">
                    <span>페이드 인: {tr.fadeIn}s</span>
                    <input
                      type="range"
                      min="0"
                      max="3"
                      step="0.1"
                      value={tr.fadeIn}
                      onChange={(e) => onUpdateAudioTrack(tr.id, { fadeIn: parseFloat(e.target.value) })}
                      className="w-16 h-1 bg-gray-700 rounded"
                    />
                  </div>
                  <div className="flex items-center justify-between bg-black/30 px-2 py-1 rounded-lg">
                    <span>페이드 아웃: {tr.fadeOut}s</span>
                    <input
                      type="range"
                      min="0"
                      max="3"
                      step="0.1"
                      value={tr.fadeOut}
                      onChange={(e) => onUpdateAudioTrack(tr.id, { fadeOut: parseFloat(e.target.value) })}
                      className="w-16 h-1 bg-gray-700 rounded"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

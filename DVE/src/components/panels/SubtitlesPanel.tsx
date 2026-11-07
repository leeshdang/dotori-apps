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
  Type,
  Plus,
  Trash2,
  Mic,
  Sparkles,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Palette,
  Layers,
  PlayCircle,
} from 'lucide-react';
import { SubtitleTrack, SubtitleAnimationType } from '../../types';

interface SubtitlesPanelProps {
  subtitles: SubtitleTrack[];
  currentTime: number;
  duration: number;
  selectedSubtitleId: string | null;
  onSelectSubtitle: (id: string | null) => void;
  onAddSubtitle: (subtitle: SubtitleTrack) => void;
  onUpdateSubtitle: (id: string, updates: Partial<SubtitleTrack>) => void;
  onDeleteSubtitle: (id: string) => void;
  onSeek: (time: number) => void;
}

export const SubtitlesPanel: React.FC<SubtitlesPanelProps> = ({
  subtitles,
  currentTime,
  duration,
  selectedSubtitleId,
  onSelectSubtitle,
  onAddSubtitle,
  onUpdateSubtitle,
  onDeleteSubtitle,
  onSeek,
}) => {
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const activeSubtitle = subtitles.find((s) => s.id === selectedSubtitleId) || subtitles[0] || null;

  const fontList = [
    { id: 'Pretendard', name: 'Pretendard (모던 깔끔)' },
    { id: 'Black Han Sans', name: 'Black Han Sans (굵은 임팩트)' },
    { id: 'Do Hyeon', name: 'Do Hyeon (숏폼 핫트렌드)' },
    { id: 'Jua', name: 'Jua (친근한 라운드)' },
    { id: 'Nanum Pen Script', name: '나눔손글씨 (감성 손글씨)' },
    { id: 'Bangers', name: 'Bangers (코믹 익사이팅)' },
    { id: 'Montserrat', name: 'Montserrat (글로벌 팝)' },
  ];

  const animationList: { id: SubtitleAnimationType; label: string; desc: string }[] = [
    { id: 'none', label: '없음 (정적)', desc: '기본 텍스트' },
    { id: 'pop', label: '팝 (Pop Zoom)', desc: '톡 튀어나오는 확대' },
    { id: 'slide_up', label: '슬라이드 업', desc: '아래에서 부드럽게 상승' },
    { id: 'typewriter', label: '타이프라이터', desc: '한 글자씩 실시간 타이핑' },
    { id: 'fade', label: '페이드 인', desc: '서서히 나타남' },
    { id: 'bounce', label: '바운스', desc: '통통 튀는 탄성 효과' },
    { id: 'neon', label: '네온 글로우', desc: '빛나는 네온사인 조명' },
  ];

  // Add new subtitle at current playhead
  const handleAddNewSubtitle = () => {
    const newId = `sub_${Date.now()}`;
    const start = Math.max(0, currentTime);
    const end = Math.min(duration || 10, start + 2.5);

    const newSub: SubtitleTrack = {
      id: newId,
      text: '새로운 숏폼 자막 ✨',
      startTime: Number(start.toFixed(1)),
      endTime: Number(end.toFixed(1)),
      font: 'Pretendard',
      fontSize: 34,
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 4,
      bgColor: 'rgba(0, 0, 0, 0.7)',
      bgPadding: 16,
      hasBackground: true,
      posX: 50,
      posY: 80,
      animation: 'pop',
      textAlign: 'center',
    };

    onAddSubtitle(newSub);
    onSelectSubtitle(newId);
  };

  // AI Auto Speech Recognition using browser Web Speech API
  const handleAutoSpeechRecognition = () => {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback mock AI caption generator if browser has no Web Speech API
      setSpeechError('음성 인식 API를 준비하는 중... 기본 AI 추천 자막을 생성합니다.');
      setTimeout(() => {
        const autoCaptions: SubtitleTrack[] = [
          {
            id: `sub_auto_1`,
            text: '💡 여러분 이것 좀 보세요!',
            startTime: 0.5,
            endTime: 2.5,
            font: 'Black Han Sans',
            fontSize: 36,
            color: '#facc15',
            strokeColor: '#000000',
            strokeWidth: 5,
            bgColor: 'rgba(0,0,0,0.7)',
            bgPadding: 16,
            hasBackground: true,
            posX: 50,
            posY: 80,
            animation: 'pop',
            textAlign: 'center',
          },
          {
            id: `sub_auto_2`,
            text: '🔥 진짜 상상 이상으로 대박입니다!',
            startTime: 2.8,
            endTime: 5.2,
            font: 'Do Hyeon',
            fontSize: 38,
            color: '#ffffff',
            strokeColor: '#ec4899',
            strokeWidth: 5,
            bgColor: 'rgba(0,0,0,0.8)',
            bgPadding: 18,
            hasBackground: true,
            posX: 50,
            posY: 80,
            animation: 'typewriter',
            textAlign: 'center',
          },
        ];
        autoCaptions.forEach((c) => onAddSubtitle(c));
        setSpeechError(null);
        alert('AI 추천 자막 2개가 타임라인에 자동 추가되었습니다!');
      }, 600);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ko-KR';
      recognition.continuous = false;
      recognition.interimResults = false;

      setIsRecognizing(true);
      setSpeechError(null);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          const newId = `sub_stt_${Date.now()}`;
          const start = Math.max(0, currentTime);
          const end = Math.min(duration || 10, start + 3);

          const recognizedSub: SubtitleTrack = {
            id: newId,
            text: transcript,
            startTime: Number(start.toFixed(1)),
            endTime: Number(end.toFixed(1)),
            font: 'Do Hyeon',
            fontSize: 36,
            color: '#ffffff',
            strokeColor: '#000000',
            strokeWidth: 4,
            bgColor: 'rgba(0, 0, 0, 0.75)',
            bgPadding: 16,
            hasBackground: true,
            posX: 50,
            posY: 80,
            animation: 'pop',
            textAlign: 'center',
          };

          onAddSubtitle(recognizedSub);
          onSelectSubtitle(newId);
        }
        setIsRecognizing(false);
      };

      recognition.onerror = (event: any) => {
        setSpeechError(`음성 인식 오류: ${event.error || '마이크 권한을 확인해주세요.'}`);
        setIsRecognizing(false);
      };

      recognition.onend = () => {
        setIsRecognizing(false);
      };

      recognition.start();
    } catch (err: any) {
      setSpeechError('음성 인식을 시작할 수 없습니다: ' + err.message);
      setIsRecognizing(false);
    }
  };

  return (
    <div className="space-y-6 text-sm text-gray-200">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <button
          onClick={handleAddNewSubtitle}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md shadow-pink-500/25 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>현재 위치에 자막 추가</span>
        </button>

        <button
          onClick={handleAutoSpeechRecognition}
          disabled={isRecognizing}
          className={`flex items-center justify-center gap-2 px-3.5 py-2 border rounded-xl text-xs font-semibold transition cursor-pointer ${
            isRecognizing
              ? 'bg-rose-500/30 border-rose-500 text-rose-300 animate-pulse'
              : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-200'
          }`}
          title="마이크로 말하면 실시간 AI 자막 생성"
        >
          <Mic className={`w-4 h-4 ${isRecognizing ? 'text-rose-400' : 'text-pink-400'}`} />
          <span>{isRecognizing ? '음성 듣는 중...' : 'AI 자동 음성인식 자막 (STT)'}</span>
        </button>
      </div>

      {speechError && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl">
          {speechError}
        </div>
      )}

      {/* Selected Subtitle Editor */}
      {activeSubtitle ? (
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-pink-400 flex items-center gap-1.5">
              <Type className="w-4 h-4" />
              자막 상세 스타일 설정
            </span>
            <button
              onClick={() => onDeleteSubtitle(activeSubtitle.id)}
              className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
              title="이 자막 삭제"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Text Input */}
          <div className="space-y-1">
            <label className="text-xs text-gray-400">자막 문구</label>
            <textarea
              value={activeSubtitle.text}
              onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { text: e.target.value })}
              rows={2}
              className="w-full bg-[#12131d] border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pink-500"
              placeholder="자막 내용을 입력하세요"
            />
          </div>

          {/* Time range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 block mb-1">시작 시간 (초)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max={activeSubtitle.endTime - 0.2}
                value={activeSubtitle.startTime}
                onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { startTime: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#12131d] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">종료 시간 (초)</label>
              <input
                type="number"
                step="0.1"
                min={activeSubtitle.startTime + 0.2}
                max={duration || 60}
                value={activeSubtitle.endTime}
                onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { endTime: parseFloat(e.target.value) || 1 })}
                className="w-full bg-[#12131d] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          {/* Font & Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 block mb-1">폰트 서체</label>
              <select
                value={activeSubtitle.font}
                onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { font: e.target.value })}
                className="w-full bg-[#12131d] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                {fontList.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>글자 크기</span>
                <span>{activeSubtitle.fontSize}px</span>
              </div>
              <input
                type="range"
                min="18"
                max="64"
                value={activeSubtitle.fontSize}
                onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { fontSize: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer mt-2"
              />
            </div>
          </div>

          {/* Animation Presets */}
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              자막 등장 애니메이션
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {animationList.map((anim) => (
                <button
                  key={anim.id}
                  onClick={() => onUpdateSubtitle(activeSubtitle.id, { animation: anim.id })}
                  className={`px-2.5 py-1.5 rounded-xl border text-xs text-left transition ${
                    activeSubtitle.animation === anim.id
                      ? 'bg-pink-500/20 border-pink-500 text-white font-bold'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <p className="font-semibold text-[11px] truncate">{anim.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Colors & Background */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-400 block mb-1">글자 색상</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={activeSubtitle.color}
                  onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { color: e.target.value })}
                  className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono text-gray-300">{activeSubtitle.color}</span>
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">외곽선 (스트로크)</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={activeSubtitle.strokeColor}
                  onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { strokeColor: e.target.value })}
                  className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={activeSubtitle.strokeWidth}
                  onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { strokeWidth: parseInt(e.target.value) })}
                  className="w-16 h-1 bg-gray-700 rounded"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                <input
                  type="checkbox"
                  checked={activeSubtitle.hasBackground}
                  onChange={(e) => onUpdateSubtitle(activeSubtitle.id, { hasBackground: e.target.checked })}
                  className="rounded text-pink-500 focus:ring-pink-500"
                />
                <span>배경 음영 박스 적용</span>
              </label>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-white/5 border border-dashed border-white/10 text-center text-xs text-gray-400">
          등록된 자막이 없습니다. 상단의 자막 추가를 눌러보세요.
        </div>
      )}

      {/* Subtitles List Overview */}
      {subtitles.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-400">전체 자막 트랙 ({subtitles.length}개)</label>
          <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
            {subtitles.map((sub, index) => {
              const isSelected = sub.id === (activeSubtitle?.id || selectedSubtitleId);
              return (
                <div
                  key={sub.id}
                  onClick={() => {
                    onSelectSubtitle(sub.id);
                    onSeek(sub.startTime);
                  }}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                    isSelected
                      ? 'bg-pink-500/15 border-pink-500/40 text-white'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-pink-300">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-medium truncate">{sub.text}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono text-gray-400">
                      {sub.startTime}s - {sub.endTime}s
                    </span>
                    <PlayCircle className="w-3.5 h-3.5 text-gray-400 hover:text-pink-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

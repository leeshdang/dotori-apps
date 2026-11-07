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
import { Plus, X } from 'lucide-react';
import { ClipItem, ClipType } from '../types';
import { detectClipType } from '../utils/detector';
import { hasSecret } from '../utils/security';

interface ManualAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (clip: ClipItem) => void;
}

export const ManualAddModal: React.FC<ManualAddModalProps> = ({
  isOpen,
  onClose,
  onAdd
}) => {
  if (!isOpen) return null;

  const [content, setContent] = useState('');
  const [note, setNote] = useState('');
  const [tags, setTags] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const detected = detectClipType(content);
    const tagsList = tags
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const newClip: ClipItem = {
      id: 'clip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      type: detected.type,
      languageDetected: detected.language,
      content: content.trim(),
      timestamp: Date.now(),
      isPinned: false,
      tags: tagsList,
      note: note.trim() || undefined,
      charCount: content.length,
      lineCount: content.split('\n').length,
      hasSecret: hasSecret(content),
      copyCount: 0
    };

    onAdd(newClip);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#12131D] border border-white/15 rounded-3xl p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-pink-400" />
            <span>수동 클립 추가</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 font-semibold block mb-1">내용 (텍스트 / 코드 / JSON / URL)</label>
            <textarea
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="클립보드에 보관할 내용을 입력하세요..."
              className="w-full p-3 bg-[#0A0A0F] border border-white/10 rounded-xl font-mono text-xs text-white focus:outline-none focus:border-pink-500/50 leading-relaxed resize-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 font-semibold block mb-1">메모 (선택사항)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="이 클립에 대한 메모나 설명..."
              className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500/50"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 font-semibold block mb-1">태그 (쉼표로 구분)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="config, api, token"
              className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500/50"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/15 transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="dotori-btn-primary px-5 py-2 rounded-xl text-xs font-semibold"
            >
              추가하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { useState, useEffect } from 'react';
import { Keyboard, X, RotateCcw, Check } from 'lucide-react';
import {
  SHORTCUT_DEFINITIONS,
  ShortcutActionId,
  ShortcutMap,
  formatKeyEventToShortcut,
  getDefaultShortcuts,
} from '../utils/shortcuts';

interface ShortcutsModalProps {
  shortcuts: ShortcutMap;
  onUpdateShortcuts: (updated: ShortcutMap) => void;
  theme?: 'dotori' | 'fresh-white';
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  shortcuts,
  onUpdateShortcuts,
  theme = 'fresh-white',
  onClose,
}) => {
  const isLight = theme === 'fresh-white';
  const [draft, setDraft] = useState<ShortcutMap>({ ...shortcuts });
  const [recordingAction, setRecordingAction] = useState<ShortcutActionId | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (!recordingAction) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setRecordingAction(null);
        return;
      }

      const combo = formatKeyEventToShortcut(e);
      if (combo) {
        setDraft((prev) => ({
          ...prev,
          [recordingAction]: combo,
        }));
        setRecordingAction(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [recordingAction]);

  const handleSave = () => {
    onUpdateShortcuts(draft);
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 350);
  };

  const handleReset = () => {
    setDraft(getDefaultShortcuts());
    setRecordingAction(null);
  };

  // Detect duplicate shortcut assignments
  const keyUsageCounts = Object.values(draft).reduce<Record<string, number>>((acc, val) => {
    const k = (val || '').trim().toLowerCase();
    if (k) acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 select-none"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl rounded-2xl shadow-2xl p-5 border transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-neutral-900 border-neutral-700 text-neutral-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between pb-3 border-b ${
            isLight ? 'border-slate-200' : 'border-neutral-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`p-1.5 rounded-lg ${
                isLight ? 'bg-indigo-50 text-indigo-600' : 'bg-blue-600/20 text-blue-400'
              }`}
            >
              <Keyboard className="w-4 h-4" />
            </div>
            <div>
              <h3 className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-neutral-100'}`}>
                환경설정 - Windows 단축키 설정
              </h3>
              <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                변경하려는 단축키 버튼을 클릭한 뒤 원하는 키를 누르세요. (취소: Esc)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
                : 'hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shortcut List */}
        <div
          className={`max-h-[58vh] overflow-y-auto py-2 my-2 space-y-1 text-xs divide-y ${
            isLight ? 'divide-slate-100' : 'divide-neutral-800/70'
          }`}
        >
          {SHORTCUT_DEFINITIONS.map((def) => {
            const isRecording = recordingAction === def.id;
            const currentKey = draft[def.id] || def.defaultKey;
            const isDuplicate = (keyUsageCounts[currentKey.trim().toLowerCase()] || 0) > 1;

            return (
              <div
                key={def.id}
                className={`flex items-center justify-between py-2 px-2 rounded-lg transition-colors ${
                  isRecording
                    ? isLight
                      ? 'bg-indigo-50/80 ring-1 ring-indigo-300'
                      : 'bg-blue-900/20 ring-1 ring-blue-500/40'
                    : isLight
                      ? 'hover:bg-slate-50'
                      : 'hover:bg-neutral-800/40'
                }`}
              >
                <div className="flex flex-col">
                  <span className={`font-medium ${isLight ? 'text-slate-800' : 'text-neutral-200'}`}>
                    {def.label}
                  </span>
                  <span className={`text-[10px] ${isDuplicate ? 'text-amber-500 font-semibold' : isLight ? 'text-slate-400' : 'text-neutral-500'}`}>
                    {isDuplicate ? `⚠ 다른 동작과 중복됨 (기본값: ${def.defaultKey})` : `기본값: ${def.defaultKey}`}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setRecordingAction(isRecording ? null : def.id);
                    }}
                    className={`min-w-[120px] px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold border transition-all cursor-pointer ${
                      isRecording
                        ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white border-transparent animate-pulse shadow-sm'
                        : isDuplicate
                          ? isLight
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : 'bg-amber-900/30 text-amber-300 border-amber-600/60'
                        : isLight
                          ? 'bg-slate-100 hover:bg-indigo-50 text-indigo-700 border-slate-200 hover:border-indigo-300'
                          : 'bg-neutral-800 hover:bg-neutral-700 text-blue-300 border-neutral-700'
                    }`}
                    title="클릭 후 새 단축키 입력"
                  >
                    {isRecording ? '키를 입력하세요...' : currentKey}
                  </button>
                  {currentKey !== def.defaultKey && (
                    <button
                      onClick={() => setDraft((prev) => ({ ...prev, [def.id]: def.defaultKey }))}
                      title="이 항목 기본값으로 복원"
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        isLight
                          ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div
          className={`pt-3 border-t flex items-center justify-between ${
            isLight ? 'border-slate-200' : 'border-neutral-800'
          }`}
        >
          <button
            onClick={handleReset}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border-neutral-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>전체 기본값 복원</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
              }`}
            >
              취소
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              {savedFeedback ? <Check className="w-3.5 h-3.5" /> : null}
              <span>{savedFeedback ? '저장 완료!' : '저장 및 적용'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

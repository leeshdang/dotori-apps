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
  Copy,
  Trash2,
  FolderOpen,
  Search,
  CheckSquare,
  Square,
  AlertTriangle,
  HardDrive,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  FolderSearch
} from 'lucide-react';
import { DuplicateGroup } from '../types';
import { fsService } from '../services/fsService';
import { Translations } from '../i18n/translations';

interface DuplicateFinderProps {
  currentPath: string;
  onNavigateToFolder: (path: string) => void;
  t: Translations;
}

export const DuplicateFinder: React.FC<DuplicateFinderProps> = ({
  currentPath,
  onNavigateToFolder,
  t
}) => {
  const [targetDir, setTargetDir] = useState(currentPath);
  const [minSizePreset, setMinSizePreset] = useState<'all' | '100kb' | '1mb' | '10mb'>('all');
  const [extFilterPreset, setExtFilterPreset] = useState<'all' | 'images' | 'videos' | 'docs'>('all');
  const [isScanning, setIsScanning] = useState(false);
  const [scannedCount, setScannedCount] = useState(0);
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [selectedPathsToDelete, setSelectedPathsToDelete] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState<string | null>(null);

  const getMinSizeBytes = () => {
    switch (minSizePreset) {
      case '100kb': return 100 * 1024;
      case '1mb': return 1024 * 1024;
      case '10mb': return 10 * 1024 * 1024;
      default: return 1;
    }
  };

  const getExtensions = () => {
    switch (extFilterPreset) {
      case 'images': return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
      case 'videos': return ['.mp4', '.mkv', '.avi', '.mov', '.webm'];
      case 'docs': return ['.pdf', '.docx', '.xlsx', '.pptx', '.txt', '.md'];
      default: return [];
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleStartScan = async () => {
    setIsScanning(true);
    setMessage(null);
    setSelectedPathsToDelete(new Set());
    setDuplicateGroups([]);

    try {
      const res = await fsService.scanDuplicates({
        dir: targetDir,
        minSizeBytes: getMinSizeBytes(),
        extensions: getExtensions()
      });
      setScannedCount(res.scannedCount);
      setDuplicateGroups(res.duplicateGroups);

      // Auto-select newer files by default (Keep oldest)
      const toDelete = new Set<string>();
      for (const group of res.duplicateGroups) {
        // Sort files by mtime ascending (oldest first)
        const sorted = [...group.files].sort((a, b) => new Date(a.mtime).getTime() - new Date(b.mtime).getTime());
        // keep the first, mark the rest
        for (let i = 1; i < sorted.length; i++) {
          toDelete.add(sorted[i].path);
        }
      }
      setSelectedPathsToDelete(toDelete);
    } catch (e: any) {
      setMessage(`오류: ${e.message}`);
    }
    setIsScanning(false);
  };

  // Smart selection helpers
  const handleKeepOldest = () => {
    const toDelete = new Set<string>();
    for (const group of duplicateGroups) {
      const sorted = [...group.files].sort((a, b) => new Date(a.mtime).getTime() - new Date(b.mtime).getTime());
      for (let i = 1; i < sorted.length; i++) {
        toDelete.add(sorted[i].path);
      }
    }
    setSelectedPathsToDelete(toDelete);
  };

  const handleKeepNewest = () => {
    const toDelete = new Set<string>();
    for (const group of duplicateGroups) {
      const sorted = [...group.files].sort((a, b) => new Date(b.mtime).getTime() - new Date(a.mtime).getTime());
      for (let i = 1; i < sorted.length; i++) {
        toDelete.add(sorted[i].path);
      }
    }
    setSelectedPathsToDelete(toDelete);
  };

  const handleKeepShortest = () => {
    const toDelete = new Set<string>();
    for (const group of duplicateGroups) {
      const sorted = [...group.files].sort((a, b) => a.path.length - b.path.length);
      for (let i = 1; i < sorted.length; i++) {
        toDelete.add(sorted[i].path);
      }
    }
    setSelectedPathsToDelete(toDelete);
  };

  const handleToggleFile = (path: string) => {
    const next = new Set(selectedPathsToDelete);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    setSelectedPathsToDelete(next);
  };

  const handleDeleteSelected = async () => {
    const paths = Array.from(selectedPathsToDelete);
    if (paths.length === 0) return;

    if (window.confirm(`${paths.length}개의 중복 파일을 완전히 삭제하시겠습니까?`)) {
      setIsScanning(true);
      await fsService.deleteFiles(paths, false);
      setMessage(t.deleteSuccess);
      // Re-scan
      await handleStartScan();
    }
  };

  // Calculate wasted storage
  const totalWastedBytes = duplicateGroups.reduce((acc, g) => {
    return acc + (g.size * (g.files.length - 1));
  }, 0);

  const selectedBytesToDelete = duplicateGroups.reduce((acc, g) => {
    let groupBytes = 0;
    for (const f of g.files) {
      if (selectedPathsToDelete.has(f.path)) groupBytes += f.size;
    }
    return acc + groupBytes;
  }, 0);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0F] overflow-y-auto p-6 select-none">
      {/* Header Info */}
      <div className="max-w-5xl mx-auto w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30">
                <Copy className="w-5 h-5" />
              </div>
              {t.dupTitle}
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-xl">
              {t.dupDesc}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleStartScan}
              disabled={isScanning}
              className="dotori-btn-primary px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shrink-0 disabled:opacity-50"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t.scanning}</span>
                </>
              ) : (
                <>
                  <FolderSearch className="w-4 h-4" />
                  <span>{t.startScan}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scan Filter Options */}
        <div className="dotori-glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {/* Target Directory */}
          <div className="sm:col-span-3 flex flex-col gap-1.5">
            <label className="text-gray-400 font-medium">{t.scanTarget}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={targetDir}
                onChange={(e) => setTargetDir(e.target.value)}
                className="flex-1 bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-xs outline-none focus:border-pink-500"
              />
              <button
                onClick={() => setTargetDir(currentPath)}
                className="px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl transition shrink-0"
              >
                현재 폴더
              </button>
            </div>
          </div>

          {/* Size Filter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-gray-400 font-medium">{t.minSize}</label>
            <div className="grid grid-cols-4 gap-1 bg-[#0A0A0F] p-1 rounded-xl border border-white/10 text-center font-mono text-[11px]">
              {(['all', '100kb', '1mb', '10mb'] as const).map(preset => (
                <button
                  key={preset}
                  onClick={() => setMinSizePreset(preset)}
                  className={`py-1 rounded-lg transition ${minSizePreset === preset ? 'bg-pink-500/25 text-pink-300 font-bold' : 'text-gray-400 hover:text-white'}`}
                >
                  {preset.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Ext Filter */}
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-gray-400 font-medium">{t.extFilter}</label>
            <div className="grid grid-cols-4 gap-1 bg-[#0A0A0F] p-1 rounded-xl border border-white/10 text-center text-[11px]">
              {[
                { id: 'all', label: '전체' },
                { id: 'images', label: '이미지' },
                { id: 'videos', label: '동영상' },
                { id: 'docs', label: '문서' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setExtFilterPreset(item.id as any)}
                  className={`py-1 rounded-lg transition ${extFilterPreset === item.id ? 'bg-indigo-600/30 text-indigo-300 font-bold' : 'text-gray-400 hover:text-white'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scan Summary Banner */}
        {duplicateGroups.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[#12131D] border border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pink-500/15 flex items-center justify-center text-pink-400">
                <Copy className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-gray-400 block">{t.dupFound}</span>
                <span className="text-lg font-bold text-white font-mono">{duplicateGroups.length} 그룹</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#12131D] border border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center text-indigo-400">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-gray-400 block">{t.wastedSpace}</span>
                <span className="text-lg font-bold text-indigo-400 font-mono">{formatBytes(totalWastedBytes)}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#12131D] border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-gray-400 block">회수 예정 공간</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">{formatBytes(selectedBytesToDelete)}</span>
              </div>
              <button
                onClick={handleDeleteSelected}
                disabled={selectedPathsToDelete.size === 0}
                className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-bold transition flex items-center gap-1.5 disabled:opacity-30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{selectedPathsToDelete.size}개 삭제</span>
              </button>
            </div>
          </div>
        )}

        {/* Notification message */}
        {message && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{message}</span>
          </div>
        )}

        {/* Smart Filter Tools */}
        {duplicateGroups.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-gray-400">스마트 자동 선택:</span>
              <button
                onClick={handleKeepOldest}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition"
              >
                {t.keepOldest}
              </button>
              <button
                onClick={handleKeepNewest}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition"
              >
                {t.keepNewest}
              </button>
              <button
                onClick={handleKeepShortest}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition"
              >
                {t.keepShortest}
              </button>
              <button
                onClick={() => setSelectedPathsToDelete(new Set())}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
              >
                {t.deselectAll}
              </button>
            </div>
          </div>
        )}

        {/* Results List */}
        {duplicateGroups.length > 0 ? (
          <div className="space-y-4">
            {duplicateGroups.map((group, groupIdx) => (
              <div
                key={groupIdx}
                className="dotori-glass-card rounded-2xl overflow-hidden border border-white/10"
              >
                {/* Group Header */}
                <div className="px-4 py-2.5 bg-white/5 border-b border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-pink-400 font-bold">Group #{groupIdx + 1}</span>
                    <span className="text-gray-400">({group.files.length}개 동일 파일)</span>
                    <span className="font-mono bg-white/10 px-2 py-0.5 rounded text-[10px] text-gray-300">
                      단일 파일 크기: {formatBytes(group.size)}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-gray-500">MD5: {group.hash}</span>
                </div>

                {/* Files in Group */}
                <div className="divide-y divide-white/5">
                  {group.files.map((file, fileIdx) => {
                    const isChecked = selectedPathsToDelete.has(file.path);
                    return (
                      <div
                        key={file.path}
                        onClick={() => handleToggleFile(file.path)}
                        className={`p-3 flex items-center justify-between gap-3 text-xs hover:bg-white/5 cursor-pointer transition ${
                          isChecked ? 'bg-rose-500/10' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 truncate flex-1">
                          <button
                            type="button"
                            className="p-1 text-gray-400 hover:text-white shrink-0"
                          >
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-rose-400" />
                            ) : (
                              <Square className="w-4 h-4 text-gray-500" />
                            )}
                          </button>
                          <div className="truncate flex-1">
                            <span className="font-semibold text-gray-200 block truncate">
                              {file.name}
                            </span>
                            <span className="text-[10px] font-mono text-gray-400 truncate block">
                              {file.path}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[11px] text-gray-400 font-mono">
                            {new Date(file.mtime).toLocaleDateString()}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateToFolder(file.path.substring(0, file.path.lastIndexOf('\\')));
                            }}
                            title="폴더로 이동"
                            className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          !isScanning && (
            <div className="p-12 text-center text-xs text-gray-500 flex flex-col items-center">
              <Sparkles className="w-8 h-8 opacity-40 mb-2 text-indigo-400" />
              <span>{t.noDuplicatesFound}</span>
            </div>
          )
        )}
      </div>
    </div>
  );
};

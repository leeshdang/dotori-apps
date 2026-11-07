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

import React, { useState, useEffect } from 'react';
import {
  PieChart,
  HardDrive,
  Folder,
  File as GenericFile,
  RotateCw,
  FolderOpen,
  ArrowUpRight,
  TrendingUp
} from 'lucide-react';
import { DiskUsageResult } from '../types';
import { fsService } from '../services/fsService';
import { Translations } from '../i18n/translations';

interface DiskUsageAnalyzerProps {
  currentPath: string;
  onNavigateToFolder: (path: string) => void;
  t: Translations;
}

export const DiskUsageAnalyzer: React.FC<DiskUsageAnalyzerProps> = ({
  currentPath,
  onNavigateToFolder,
  t
}) => {
  const [data, setData] = useState<DiskUsageResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [targetDir, setTargetDir] = useState(currentPath);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const loadDiskUsage = async (dirToScan: string) => {
    setLoading(true);
    try {
      const res = await fsService.getDiskUsage(dirToScan);
      setData(res);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    setTargetDir(currentPath);
    loadDiskUsage(currentPath);
  }, [currentPath]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0F] overflow-y-auto p-6 select-none">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20">
                <PieChart className="w-5 h-5" />
              </div>
              {t.diskTitle}
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-xl">
              {t.diskDesc}
            </p>
          </div>

          <button
            onClick={() => loadDiskUsage(targetDir)}
            disabled={loading}
            className="dotori-btn-primary px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.analyze}</span>
          </button>
        </div>

        {/* Total Folder Size Banner */}
        {data && (
          <div className="p-4 rounded-2xl bg-[#12131D] border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 flex items-center justify-center text-cyan-400">
                <HardDrive className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 block">{t.totalSize}</span>
                <span className="text-xl font-extrabold text-white font-mono">
                  {formatBytes(data.totalFolderSize)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-400 block">항목 수</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">
                {data.items.length}개
              </span>
            </div>
          </div>
        )}

        {/* Breakdown List with Percentage Progress Bars */}
        <div className="dotori-glass-card rounded-2xl overflow-hidden border border-white/10">
          <div className="p-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between text-xs font-bold text-gray-200">
            <span>{t.folderBreakdown}</span>
            <span className="text-gray-400 font-mono text-[11px] truncate max-w-xs">{targetDir}</span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-gray-400 animate-pulse">
              폴더 용량 계산 및 분석 중...
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="p-10 text-center text-xs text-gray-500">
              분석할 항목이 없습니다.
            </div>
          ) : (
            <div className="divide-y divide-white/5 p-2">
              {data.items.map((item, idx) => {
                const percent = data.totalFolderSize > 0
                  ? ((item.size / data.totalFolderSize) * 100).toFixed(1)
                  : '0';

                return (
                  <div
                    key={item.path}
                    onClick={() => {
                      if (item.isDirectory) {
                        setTargetDir(item.path);
                        loadDiskUsage(item.path);
                      }
                    }}
                    className={`p-3 rounded-xl hover:bg-white/5 transition flex flex-col gap-2 ${
                      item.isDirectory ? 'cursor-pointer' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 truncate flex-1 mr-4">
                        <span className="font-mono text-gray-500 text-[11px] w-6 text-right">
                          #{idx + 1}
                        </span>
                        {item.isDirectory ? (
                          <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <GenericFile className="w-4 h-4 text-cyan-400 shrink-0" />
                        )}
                        <span className="font-semibold text-gray-200 truncate">
                          {item.name}
                        </span>
                        {item.isDirectory && (
                          <span className="text-[10px] text-gray-500">
                            ({item.fileCount}개 파일)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-xs text-pink-400 font-bold">
                          {formatBytes(item.size)}
                        </span>
                        <span className="font-mono text-[11px] text-gray-400 w-12 text-right">
                          {percent}%
                        </span>
                        {item.isDirectory && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateToFolder(item.path);
                            }}
                            title="탐색기에서 열기"
                            className="p-1 text-gray-400 hover:text-white rounded"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Visual Progress Bar */}
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-pink-500 transition-all duration-500"
                        style={{ width: `${Math.max(Number(percent), 1)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

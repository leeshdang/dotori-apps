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

import React, { useState, useMemo } from 'react';
import {
  Edit3,
  Check,
  RotateCcw,
  AlertCircle,
  FileText,
  Hash,
  Type,
  Calendar,
  Sparkles,
  ArrowRight,
  FolderOpen,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { FileItem, RenameOperation } from '../types';
import { fsService } from '../services/fsService';
import { Translations } from '../i18n/translations';

interface BatchRenamerProps {
  files: FileItem[];
  currentPath: string;
  onRefreshExplorer: () => void;
  t: Translations;
}

export const BatchRenamer: React.FC<BatchRenamerProps> = ({
  files: initialFiles,
  currentPath,
  onRefreshExplorer,
  t
}) => {
  const [activeTab, setActiveTab] = useState<'replace' | 'prefixSuffix' | 'numbering' | 'case' | 'dateTime'>('replace');
  const [fileList, setFileList] = useState<FileItem[]>(initialFiles);

  // Mode 1: Find & Replace
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [useRegex, setUseRegex] = useState(false);

  // Mode 2: Prefix / Suffix
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');

  // Mode 3: Numbering
  const [startNum, setStartNum] = useState(1);
  const [digits, setDigits] = useState(3);
  const [numberPosition, setNumberPosition] = useState<'suffix' | 'prefix'>('suffix');
  const [numberSeparator, setNumberSeparator] = useState('_');

  // Mode 4: Case
  const [caseType, setCaseType] = useState<'lower' | 'upper' | 'title' | 'camel' | 'kebab' | 'snake'>('lower');

  // Mode 5: Date/Time
  const [dateFormat, setDateFormat] = useState<'YYYY-MM-DD' | 'YYYYMMDD' | 'YYYY-MM-DD_HHmm'>('YYYY-MM-DD');
  const [datePosition, setDatePosition] = useState<'prefix' | 'suffix'>('prefix');

  // Undo stack
  const [undoOperations, setUndoOperations] = useState<RenameOperation[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Update file list if props change
  React.useEffect(() => {
    if (initialFiles.length > 0) {
      setFileList(initialFiles);
    }
  }, [initialFiles]);

  // Load files in current directory if empty
  const handleLoadCurrentDirFiles = async () => {
    const res = await fsService.listDir(currentPath);
    setFileList(res.items.filter(i => !i.isDirectory));
  };

  // Compute New Names in Real-time
  const previewList = useMemo(() => {
    const invalidWindowsChars = /[\\/:*?"<>|]/;
    const usedNames = new Set<string>();

    return fileList.map((item, index) => {
      const ext = item.ext;
      const baseName = item.name.substring(0, item.name.length - ext.length);
      let newBase = baseName;

      // Apply based on active tab
      if (activeTab === 'replace' && findText) {
        try {
          if (useRegex) {
            const regex = new RegExp(findText, 'g');
            newBase = newBase.replace(regex, replaceText);
          } else {
            newBase = newBase.split(findText).join(replaceText);
          }
        } catch {}
      } else if (activeTab === 'prefixSuffix') {
        newBase = `${prefix}${newBase}${suffix}`;
      } else if (activeTab === 'numbering') {
        const numStr = String(startNum + index).padStart(digits, '0');
        if (numberPosition === 'prefix') {
          newBase = `${numStr}${numberSeparator}${newBase}`;
        } else {
          newBase = `${newBase}${numberSeparator}${numStr}`;
        }
      } else if (activeTab === 'case') {
        if (caseType === 'lower') newBase = newBase.toLowerCase();
        else if (caseType === 'upper') newBase = newBase.toUpperCase();
        else if (caseType === 'title') {
          newBase = newBase.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());
        } else if (caseType === 'camel') {
          newBase = newBase.replace(/(?:^\w|[A-Z]|\b\w|\s+)/g, (match, i) =>
            i === 0 ? match.toLowerCase() : match.toUpperCase()
          ).replace(/[\s-_]+/g, '');
        } else if (caseType === 'kebab') {
          newBase = newBase.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase();
        } else if (caseType === 'snake') {
          newBase = newBase.replace(/([a-z])([A-Z])/g, '$1_$2').replace(/[\s-]+/g, '_').toLowerCase();
        }
      } else if (activeTab === 'dateTime') {
        const date = new Date(item.mtime || Date.now());
        const pad = (n: number) => String(n).padStart(2, '0');
        let dStr = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
        if (dateFormat === 'YYYYMMDD') dStr = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
        else if (dateFormat === 'YYYY-MM-DD_HHmm') dStr = `${dStr}_${pad(date.getHours())}${pad(date.getMinutes())}`;

        if (datePosition === 'prefix') newBase = `${dStr}_${newBase}`;
        else newBase = `${newBase}_${dStr}`;
      }

      const finalName = `${newBase}${ext}`;
      const dir = item.path.substring(0, item.path.lastIndexOf('\\'));
      const newPath = `${dir}\\${finalName}`;

      let hasConflict = false;
      let conflictReason = '';

      if (invalidWindowsChars.test(finalName)) {
        hasConflict = true;
        conflictReason = '금지된 특수문자 포함';
      } else if (usedNames.has(newPath.toLowerCase())) {
        hasConflict = true;
        conflictReason = '중복된 파일명 충돌';
      }
      usedNames.add(newPath.toLowerCase());

      return {
        original: item,
        newName: finalName,
        newPath,
        isModified: item.name !== finalName,
        hasConflict,
        conflictReason
      };
    });
  }, [
    fileList,
    activeTab,
    findText,
    replaceText,
    useRegex,
    prefix,
    suffix,
    startNum,
    digits,
    numberPosition,
    numberSeparator,
    caseType,
    dateFormat,
    datePosition
  ]);

  const hasAnyConflict = previewList.some(p => p.hasConflict);
  const modifiedCount = previewList.filter(p => p.isModified).length;

  const handleApply = async () => {
    if (hasAnyConflict) {
      alert('일부 파일명에 충돌 또는 잘못된 문자가 있어 변경할 수 없습니다.');
      return;
    }

    const ops: RenameOperation[] = previewList
      .filter(p => p.isModified)
      .map(p => ({
        oldPath: p.original.path,
        newPath: p.newPath
      }));

    if (ops.length === 0) {
      alert('변경된 내용이 없습니다.');
      return;
    }

    if (window.confirm(`${ops.length}개 파일의 이름을 일괄 변경하시겠습니까?`)) {
      setIsProcessing(true);
      setStatusMessage(null);
      const res = await fsService.batchRename(ops);
      setUndoOperations(res.undoOperations);
      setStatusMessage(`${ops.length}개 파일 이름이 성공적으로 변경되었습니다!`);
      setIsProcessing(false);
      onRefreshExplorer();
      // Reload current files
      handleLoadCurrentDirFiles();
    }
  };

  const handleUndo = async () => {
    if (!undoOperations || undoOperations.length === 0) return;
    if (window.confirm(`마지막으로 변경된 ${undoOperations.length}개 파일 이름을 원래대로 되돌리시겠습니까?`)) {
      setIsProcessing(true);
      await fsService.batchRename(undoOperations);
      setUndoOperations(null);
      setStatusMessage('이전 파일명으로 복원되었습니다.');
      setIsProcessing(false);
      onRefreshExplorer();
      handleLoadCurrentDirFiles();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0F] overflow-y-auto p-6 select-none">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-pink-500 to-indigo-600 text-white shadow-md shadow-pink-500/20">
                <Edit3 className="w-5 h-5" />
              </div>
              {t.renameTitle}
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-xl">
              {t.renameDesc}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadCurrentDirFiles}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold transition"
            >
              현재 폴더 파일 전체 불러오기
            </button>
            {undoOperations && (
              <button
                onClick={handleUndo}
                disabled={isProcessing}
                className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.undoRename}</span>
              </button>
            )}
          </div>
        </div>

        {/* Rule Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-[#12131D] p-1.5 rounded-2xl border border-white/10 text-xs">
          {[
            { id: 'replace', label: t.renameModeFindReplace, icon: FileText },
            { id: 'prefixSuffix', label: t.renameModeAddPrefixSuffix, icon: Sparkles },
            { id: 'numbering', label: t.renameModeNumbering, icon: Hash },
            { id: 'case', label: t.renameModeCase, icon: Type },
            { id: 'dateTime', label: t.renameModeDateTime, icon: Calendar },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-3 rounded-xl flex items-center justify-center gap-2 font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-md shadow-pink-500/20 font-bold'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Control Box per Rule */}
        <div className="dotori-glass-card rounded-2xl p-4 text-xs">
          {activeTab === 'replace' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 block mb-1 font-medium">{t.findText}</label>
                <input
                  type="text"
                  placeholder="예: DSC, IMG_, 공백 등"
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono outline-none focus:border-pink-500"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1 font-medium">{t.replaceText}</label>
                <input
                  type="text"
                  placeholder="바꿀 문자열 입력"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono outline-none focus:border-pink-500"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="regexCheck"
                  checked={useRegex}
                  onChange={(e) => setUseRegex(e.target.checked)}
                  className="accent-pink-500 rounded"
                />
                <label htmlFor="regexCheck" className="text-gray-300 cursor-pointer">
                  {t.useRegex}
                </label>
              </div>
            </div>
          )}

          {activeTab === 'prefixSuffix' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 block mb-1 font-medium">{t.prefix}</label>
                <input
                  type="text"
                  placeholder="예: [도토리]_"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono outline-none focus:border-pink-500"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1 font-medium">{t.suffix}</label>
                <input
                  type="text"
                  placeholder="예: _완료"
                  value={suffix}
                  onChange={(e) => setSuffix(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono outline-none focus:border-pink-500"
                />
              </div>
            </div>
          )}

          {activeTab === 'numbering' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-gray-400 block mb-1 font-medium">{t.startNumber}</label>
                <input
                  type="number"
                  value={startNum}
                  onChange={(e) => setStartNum(Number(e.target.value))}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono outline-none"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1 font-medium">{t.digits}</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={digits}
                  onChange={(e) => setDigits(Number(e.target.value))}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono outline-none"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1 font-medium">위치</label>
                <select
                  value={numberPosition}
                  onChange={(e) => setNumberPosition(e.target.value as any)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="suffix">파일명 뒤 (접미)</option>
                  <option value="prefix">파일명 앞 (접두)</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 block mb-1 font-medium">구분자</label>
                <input
                  type="text"
                  value={numberSeparator}
                  onChange={(e) => setNumberSeparator(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white font-mono outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'case' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'lower', label: t.caseLower },
                { id: 'upper', label: t.caseUpper },
                { id: 'title', label: t.caseTitle },
                { id: 'camel', label: t.caseCamel },
                { id: 'kebab', label: t.caseKebab },
                { id: 'snake', label: t.caseSnake },
              ].map(c => (
                <button
                  key={c.id}
                  onClick={() => setCaseType(c.id as any)}
                  className={`p-2.5 rounded-xl border text-xs font-medium transition ${
                    caseType === c.id
                      ? 'bg-pink-500/20 text-pink-300 border-pink-500/40 font-bold'
                      : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'dateTime' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 block mb-1 font-medium">날짜 형식</label>
                <select
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value as any)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="YYYY-MM-DD">YYYY-MM-DD (예: 2026-10-24)</option>
                  <option value="YYYYMMDD">YYYYMMDD (예: 20261024)</option>
                  <option value="YYYY-MM-DD_HHmm">YYYY-MM-DD_HHmm (예: 2026-10-24_1530)</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 block mb-1 font-medium">삽입 위치</label>
                <select
                  value={datePosition}
                  onChange={(e) => setDatePosition(e.target.value as any)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="prefix">파일명 앞 (접두)</option>
                  <option value="suffix">파일명 뒤 (접미)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Live Preview Comparison Table */}
        <div className="dotori-glass-card rounded-2xl overflow-hidden border border-white/10 flex flex-col">
          <div className="p-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-gray-200">
              <span>{t.previewChanges}</span>
              <span className="text-pink-400 font-mono">({modifiedCount} / {fileList.length} 변경 예정)</span>
            </div>

            <button
              onClick={handleApply}
              disabled={isProcessing || modifiedCount === 0 || hasAnyConflict}
              className="dotori-btn-primary px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
            >
              <Check className="w-4 h-4" />
              <span>{t.applyRename}</span>
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {previewList.length === 0 ? (
              <div className="p-10 text-center text-xs text-gray-500">
                변환할 파일이 선택되지 않았습니다. 상단 "현재 폴더 파일 전체 불러오기" 버튼을 누르거나 탐색기에서 파일을 선택하세요.
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px] tracking-wider bg-[#0A0A0F]/50 sticky top-0">
                    <th className="py-2.5 px-3 font-semibold">{t.originalName}</th>
                    <th className="w-8 text-center"></th>
                    <th className="py-2.5 px-3 font-semibold">{t.newName}</th>
                    <th className="w-32 px-3 text-right">상태</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {previewList.map((item, idx) => (
                    <tr
                      key={idx}
                      className={`hover:bg-white/5 transition ${
                        item.hasConflict
                          ? 'bg-rose-500/10'
                          : item.isModified
                          ? 'bg-pink-500/5'
                          : ''
                      }`}
                    >
                      <td className="py-2 px-3 text-gray-400 truncate max-w-xs font-mono text-[11px]">
                        {item.original.name}
                      </td>
                      <td className="py-2 text-center text-gray-600">
                        <ArrowRight className="w-3.5 h-3.5 mx-auto" />
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] truncate max-w-xs">
                        <span className={item.isModified ? 'text-pink-400 font-bold' : 'text-gray-400'}>
                          {item.newName}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right text-[11px]">
                        {item.hasConflict ? (
                          <span className="text-rose-400 font-semibold flex items-center justify-end gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {item.conflictReason}
                          </span>
                        ) : item.isModified ? (
                          <span className="text-emerald-400 font-medium">변경됨</span>
                        ) : (
                          <span className="text-gray-500">동일함</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

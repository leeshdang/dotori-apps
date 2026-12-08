import React, { useState, useEffect } from 'react';
import { X, PackagePlus, FolderPlus, FilePlus, Trash2, KeyRound, HardDrive, Cpu, ShieldAlert } from 'lucide-react';
import { Language, CompressOptions } from '../types';
import { translations } from '../i18n/translations';

interface CompressModalProps {
  theme: 'dotori' | 'fresh-white';
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  initialFiles: string[];
  defaultFormat: string;
  defaultLevel: number;
  cpuThreads: number;
  onStartCompress: (options: CompressOptions) => void;
}

export const CompressModal: React.FC<CompressModalProps> = ({
  theme,
  isOpen,
  onClose,
  lang,
  initialFiles,
  defaultFormat,
  defaultLevel,
  cpuThreads,
  onStartCompress,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const [files, setFiles] = useState<string[]>(initialFiles);
  const [targetPath, setTargetPath] = useState<string>('');
  const [format, setFormat] = useState<string>(defaultFormat || 'zip');
  const [level, setLevel] = useState<number>(defaultLevel ?? 5);
  const [splitSizePreset, setSplitSizePreset] = useState<string>('none');
  const [customSplitValue, setCustomSplitValue] = useState<string>('100');
  const [customSplitUnit, setCustomSplitUnit] = useState<string>('m');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [encryptionMethod, setEncryptionMethod] = useState<'aes256' | 'zipcrypto'>('aes256');
  const [encryptHeader, setEncryptHeader] = useState<boolean>(false);

  // Auto-generate default output path when files change
  useEffect(() => {
    const clean = (initialFiles || []).filter(f => f && typeof f === 'string' && !f.startsWith('-'));
    setFiles(clean);
    if (clean.length > 0) {
      const first = clean[0];
      const lastSlash = Math.max(first.lastIndexOf('\\'), first.lastIndexOf('/'));
      const dir = lastSlash > 0 ? first.substring(0, lastSlash) : (first.includes(':') ? first.substring(0, 3) : 'C:\\');
      let baseName = lastSlash >= 0 ? first.substring(lastSlash + 1) : first;
      // 확장자 제거 (예: 한컴오피스뷰어.lnk -> 한컴오피스뷰어)
      baseName = baseName.replace(/\.[^/.]+$/, '');
      if (!baseName || baseName.startsWith('-')) baseName = 'Archive';
      setTargetPath(`${dir}\\${baseName}.${format}`);
    } else {
      setTargetPath(`C:\\Archive.${format}`);
    }
  }, [initialFiles, format]);

  const handleAddFiles = async () => {
    if (!window.electronAPI) return;
    const paths = await window.electronAPI.openFiles();
    if (paths && paths.length > 0) {
      setFiles((prev) => Array.from(new Set([...prev, ...paths])));
    }
  };

  const handleAddFolder = async () => {
    if (!window.electronAPI) return;
    const paths = await window.electronAPI.openFolder();
    if (paths && paths.length > 0) {
      setFiles((prev) => Array.from(new Set([...prev, ...paths])));
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBrowseTarget = async () => {
    if (!window.electronAPI) return;
    const defaultName = targetPath ? targetPath.split(/[/\\]/).pop() : `Archive.${format}`;
    const selected = await window.electronAPI.saveArchive({ defaultName, ext: format });
    if (selected) {
      setTargetPath(selected);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) {
      alert('압축할 파일 또는 폴더를 1개 이상 추가해주세요.');
      return;
    }
    if (!targetPath) {
      alert('저장할 압축 파일 경로를 지정해주세요.');
      return;
    }

    // Compute split size
    let finalSplitSize = 'none';
    if (splitSizePreset === 'custom') {
      const val = parseInt(customSplitValue, 10);
      if (!val || val <= 0) {
        alert('올바른 분할 크기 숫자를 입력해주세요.');
        return;
      }
      finalSplitSize = `${val}${customSplitUnit}`;
    } else {
      finalSplitSize = splitSizePreset;
    }

    onStartCompress({
      targetPath,
      sourcePaths: files,
      format: format as any,
      compressionLevel: level,
      splitSize: finalSplitSize,
      password: password || undefined,
      encryptionMethod: format === 'zip' && password ? encryptionMethod : undefined,
      encryptHeader: format === '7z' ? encryptHeader : false,
      cpuThreads,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className={`w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] transition-colors duration-150 ${
        isLight
          ? 'bg-white border border-slate-200 text-slate-800 shadow-slate-300/50'
          : 'bg-[#12131D] border border-white/15 text-gray-200'
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition ${
            isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-pink-500/20 to-indigo-500/20 border border-pink-500/30">
            <PackagePlus className="w-6 h-6 text-pink-500" />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.compressTitle}</h2>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>초고속 멀티스레드 압축 및 분할 압축 설정</p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
          {/* Target Archive Path */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>{t.targetFile}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={targetPath}
                onChange={(e) => setTargetPath(e.target.value)}
                placeholder="C:\Users\...\Archive.zip"
                className={`flex-1 px-3 py-2 text-xs font-mono rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                    : 'bg-black/40 border-white/10 text-gray-200'
                }`}
                required
              />
              <button
                type="button"
                onClick={handleBrowseTarget}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition cursor-pointer border ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                }`}
              >
                {t.selectLocation}
              </button>
            </div>
          </div>

          {/* Files to compress list */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                압축 대상 목록 ({files.length}개)
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddFiles}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg transition cursor-pointer border ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
                  }`}
                >
                  <FilePlus className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{t.addFiles}</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddFolder}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg transition cursor-pointer border ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
                  }`}
                >
                  <FolderPlus className="w-3.5 h-3.5 text-pink-500" />
                  <span>{t.addFolder}</span>
                </button>
              </div>
            </div>

            <div className={`h-32 rounded-xl p-2 overflow-y-auto custom-scrollbar border divide-y ${
              isLight
                ? 'bg-slate-50 border-slate-200 divide-slate-200/60'
                : 'bg-black/40 border-white/10 divide-white/5'
            }`}>
              {files.length === 0 ? (
                <div className={`h-full flex items-center justify-center text-xs ${isLight ? 'text-slate-400' : 'text-gray-500'}`}>
                  파일이나 폴더를 추가하거나 여기로 끌어다 놓으세요.
                </div>
              ) : (
                files.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 px-1.5 text-xs group">
                    <span className={`font-mono truncate pr-2 ${isLight ? 'text-slate-800' : 'text-gray-300'}`}>{f}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      className={`transition p-1 rounded-md ${
                        isLight ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50' : 'text-gray-500 hover:text-rose-400 hover:bg-white/10'
                      }`}
                      title={t.removeFile}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Format & Level Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>{t.archiveFormat}</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-800'
                    : 'bg-black/40 border-white/10 text-gray-200'
                }`}
              >
                <option value="zip">ZIP (표준 압축 / 범용 호환성)</option>
                <option value="7z">7z (초고압축 LZMA2 알고리즘)</option>
                <option value="tar">TAR (단순 패키징 아카이브)</option>
                <option value="gzip">GZIP (단일 파일 압축)</option>
                <option value="bzip2">BZIP2 (높은 압축률)</option>
                <option value="xz">XZ (최신 고압축 형식)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>{t.compressionLevel}</label>
              <select
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className={`w-full px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-800'
                    : 'bg-black/40 border-white/10 text-gray-200'
                }`}
              >
                <option value="0">0 - 압축 안함 (가장 빠름 / 단순 묶기)</option>
                <option value="1">1 - 가장 빠름</option>
                <option value="5">5 - 보통 (표준 권장)</option>
                <option value="7">7 - 최대 압축</option>
                <option value="9">9 - 초고압축 (Ultra)</option>
              </select>
            </div>
          </div>

          {/* ALZip-Style Split Compression Settings */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-800'
              : 'bg-white/5 border-white/10 text-gray-200'
          }`}>
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-indigo-500" />
              <label className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.splitSize}</label>
            </div>

            <select
              value={splitSizePreset}
              onChange={(e) => setSplitSizePreset(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-800'
                  : 'bg-black/40 border-white/10 text-gray-200'
              }`}
            >
              <option value="none">{t.splitNone}</option>
              <option value="10m">10 MB (네이버 메일 / 다음 메일 첨부)</option>
              <option value="25m">25 MB (Gmail 첨부 용량 제한)</option>
              <option value="100m">100 MB (카카오톡 PC 대용량 전송)</option>
              <option value="650m">650 MB (CD 650M)</option>
              <option value="700m">700 MB (CD 700M 표준)</option>
              <option value="4700m">4.7 GB (DVD 1계층 표준)</option>
              <option value="8500m">8.5 GB (DVD 2계층 듀얼레이어)</option>
              <option value="custom">직접 크기 입력 (Custom)...</option>
            </select>

            {splitSizePreset === 'custom' && (
              <div className="flex items-center gap-2 pt-1 animate-in fade-in duration-150">
                <input
                  type="number"
                  min="1"
                  value={customSplitValue}
                  onChange={(e) => setCustomSplitValue(e.target.value)}
                  className={`w-32 px-3 py-1.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-800'
                      : 'bg-black/40 border-white/10 text-gray-200'
                  }`}
                  placeholder="크기"
                />
                <select
                  value={customSplitUnit}
                  onChange={(e) => setCustomSplitUnit(e.target.value)}
                  className={`px-3 py-1.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-800'
                      : 'bg-black/40 border-white/10 text-gray-200'
                  }`}
                >
                  <option value="k">KB</option>
                  <option value="m">MB</option>
                  <option value="g">GB</option>
                </select>
                <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>단위로 균등 분할 생성됩니다.</span>
              </div>
            )}
          </div>

          {/* Password & Encryption Settings */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-800'
              : 'bg-white/5 border-white/10 text-gray-200'
          }`}>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-pink-500" />
              <label className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.password}</label>
            </div>

            <div className="flex gap-2">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className={`flex-1 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'
                    : 'bg-black/40 border-white/10 text-gray-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl transition cursor-pointer border ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-gray-300 hover:text-white'
                }`}
              >
                {showPassword ? '숨기기' : '보기'}
              </button>
            </div>

            {format === 'zip' && password && (
              <div className="space-y-1.5 pt-1">
                <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>{t.encryptionMethod}</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEncryptionMethod('aes256')}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer text-left ${
                      encryptionMethod === 'aes256'
                        ? 'bg-pink-500/15 border-pink-500 text-pink-500'
                        : isLight
                        ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                        : 'bg-black/40 border-white/10 text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    {t.encAes256}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEncryptionMethod('zipcrypto')}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer text-left ${
                      encryptionMethod === 'zipcrypto'
                        ? 'bg-amber-500/15 border-amber-500 text-amber-500'
                        : isLight
                        ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                        : 'bg-black/40 border-white/10 text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    {t.encZipCrypto}
                  </button>
                </div>
                {encryptionMethod === 'zipcrypto' && (
                  <p className="text-[11px] text-amber-500 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.encZipCryptoHint}</span>
                  </p>
                )}
              </div>
            )}

            {format === '7z' && password && (
              <label className="flex items-center gap-2 text-xs text-pink-500 cursor-pointer pt-1 font-medium">
                <input
                  type="checkbox"
                  checked={encryptHeader}
                  onChange={(e) => setEncryptHeader(e.target.checked)}
                  className="rounded text-pink-500 focus:ring-pink-500"
                />
                <span>{t.encryptHeader} (압축 내 파일명 목록까지 완벽 암호화)</span>
              </label>
            )}
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                  : 'bg-white/10 hover:bg-white/15 border-white/10 text-gray-300 hover:text-white'
              }`}
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="glow-btn px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition cursor-pointer flex items-center gap-2 shadow-lg shadow-pink-500/25"
            >
              <PackagePlus className="w-4 h-4" />
              <span>{t.startCompress}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

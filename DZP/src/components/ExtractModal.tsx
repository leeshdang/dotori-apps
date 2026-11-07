import React, { useState, useEffect } from 'react';
import { X, FolderArchive, FolderOpen, KeyRound, Check } from 'lucide-react';
import { Language, ExtractOptions } from '../types';
import { translations } from '../i18n/translations';

interface ExtractModalProps {
  theme: 'dotori' | 'fresh-white';
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  archivePath: string;
  onStartExtract: (options: ExtractOptions) => void;
}

export const ExtractModal: React.FC<ExtractModalProps> = ({
  theme,
  isOpen,
  onClose,
  lang,
  archivePath,
  onStartExtract,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const [outputDir, setOutputDir] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [overwriteMode, setOverwriteMode] = useState<'overwrite' | 'skip' | 'rename'>('overwrite');

  useEffect(() => {
    if (archivePath) {
      // Default extract to subfolder named after archive
      const dir = archivePath.replace(/[/\\][^/\\]+$/, '');
      const baseName = archivePath.split(/[/\\]/).pop()?.replace(/\.[^/.]+$/, '') || 'Extracted';
      setOutputDir(`${dir}\\${baseName}`);
    }
  }, [archivePath]);

  const handleBrowseDir = async () => {
    if (!window.electronAPI) return;
    const selected = await window.electronAPI.selectExtractDir(outputDir);
    if (selected) {
      setOutputDir(selected);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outputDir) {
      alert('압축을 풀 대상 폴더를 지정해주세요.');
      return;
    }
    onStartExtract({
      archivePath,
      outputDir,
      password: password || undefined,
      overwriteMode,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className={`w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col transition-colors duration-150 ${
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

        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-sky-500/20 border border-indigo-500/30">
            <FolderArchive className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.extractTitle}</h2>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>초고속 멀티스레드 압축 해제</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Archive Path */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>{t.archivePath}</label>
            <input
              type="text"
              readOnly
              value={archivePath}
              className={`w-full px-3 py-2 text-xs font-mono rounded-xl select-all border ${
                isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-600'
                  : 'bg-black/40 border-white/10 text-gray-400'
              }`}
            />
          </div>

          {/* Destination Dir */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>{t.extractDest}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={outputDir}
                onChange={(e) => setOutputDir(e.target.value)}
                className={`flex-1 px-3 py-2 text-xs font-mono rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/50 border ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900'
                    : 'bg-black/40 border-white/10 text-gray-200'
                }`}
                required
              />
              <button
                type="button"
                onClick={handleBrowseDir}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition cursor-pointer border ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                }`}
              >
                {t.browse}
              </button>
            </div>
          </div>

          {/* Overwrite Options */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>동일 파일 존재 시 처리</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'overwrite', label: '덮어쓰기' },
                { id: 'skip', label: '건너뛰기' },
                { id: 'rename', label: '자동 이름변경' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOverwriteMode(opt.id as any)}
                  className={`py-2 px-2 rounded-xl text-xs font-medium border transition cursor-pointer flex items-center justify-center gap-1 ${
                    overwriteMode === opt.id
                      ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-500 font-bold'
                      : isLight
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                      : 'bg-white/5 hover:bg-white/10 border-white/5 text-gray-400'
                  }`}
                >
                  {overwriteMode === opt.id && <Check className="w-3.5 h-3.5" />}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Optional Password */}
          <div className={`p-4 rounded-2xl border space-y-2.5 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
          }`}>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-indigo-500" />
              <label className={`text-xs font-semibold ${isLight ? 'text-slate-800' : 'text-gray-300'}`}>{t.password} (암호화된 경우 입력)</label>
            </div>
            <div className="flex gap-2">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호"
                className={`flex-1 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/50 border ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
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
          </div>

          {/* Actions */}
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
              className="glow-btn px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition cursor-pointer flex items-center gap-2 shadow-lg shadow-indigo-500/25"
            >
              <FolderArchive className="w-4 h-4" />
              <span>{t.startExtract}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

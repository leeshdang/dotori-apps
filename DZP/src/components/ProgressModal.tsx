import React, { useEffect } from 'react';
import { Loader2, CheckCircle, AlertTriangle, FolderOpen, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface ProgressModalProps {
  theme: 'dotori' | 'fresh-white';
  isOpen: boolean;
  type: 'compress' | 'extract';
  percent: number;
  rawStatus: string;
  isCompleted: boolean;
  isError: boolean;
  errorMessage: string;
  resultPath: string;
  onCancel: () => void;
  onClose: () => void;
  lang: Language;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  theme,
  isOpen,
  type,
  percent,
  rawStatus,
  isCompleted,
  isError,
  errorMessage,
  resultPath,
  onCancel,
  onClose,
  lang,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  useEffect(() => {
    if (isOpen && isCompleted && !isError) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ec4899', '#6366f1', '#38bdf8', '#34d399']
        });
      } catch {}
    }
  }, [isOpen, isCompleted, isError]);

  if (!isOpen) return null;

  const handleOpenFolder = () => {
    if (window.electronAPI && resultPath) {
      window.electronAPI.openFolderInExplorer(resultPath);
    }
  };

  return (
    <div
      style={{ backgroundColor: isLight ? 'rgba(15, 23, 42, 0.45)' : 'rgba(0, 0, 0, 0.75)' }}
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4 animate-in fade-in duration-150"
    >
      <div className={`w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col text-center transition-colors duration-150 ${
        isLight
          ? 'bg-white border border-slate-200 text-slate-800 shadow-slate-300/50'
          : 'bg-[#12131D] border border-white/15 text-gray-200'
      }`}>
        {/* Status Icon */}
        <div className="mx-auto mb-4">
          {isError ? (
            <div className="p-4 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-500">
              <AlertTriangle className="w-10 h-10" />
            </div>
          ) : isCompleted ? (
            <div className="p-4 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-500 animate-in zoom-in-75 duration-200">
              <CheckCircle className="w-10 h-10" />
            </div>
          ) : (
            <div className="p-4 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-500">
              <Loader2 className="w-10 h-10 animate-spin" />
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className={`text-xl font-bold mb-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>
          {isError
            ? t.operationFailed
            : isCompleted
            ? (type === 'compress' ? t.compressComplete : t.extractComplete)
            : (type === 'compress' ? '압축 진행 중...' : '압축 푸는 중...')}
        </h3>

        <p className={`text-xs mb-5 font-mono truncate px-4 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
          {isError ? errorMessage : rawStatus || (isCompleted ? resultPath : '처리 중...')}
        </p>

        {/* Progress Bar (Active only) */}
        {!isCompleted && !isError && (
          <div className="space-y-2 mb-6">
            <div className={`w-full h-3 rounded-full overflow-hidden p-0.5 border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/50 border-white/10'
            }`}>
              <div
                className="h-full bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-400 rounded-full transition-all duration-200"
                style={{ width: `${Math.max(5, percent)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className={isLight ? 'text-slate-400' : 'text-gray-500'}>진행률</span>
              <span className="font-bold text-pink-500">{percent}%</span>
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="flex items-center justify-center gap-3 pt-2">
          {isCompleted && !isError ? (
            <>
              {resultPath && (
                <button
                  onClick={handleOpenFolder}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                  }`}
                >
                  <FolderOpen className="w-4 h-4 text-indigo-500" />
                  <span>{t.openOutputFolder}</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="glow-btn px-6 py-2.5 rounded-xl text-xs font-bold text-white transition cursor-pointer"
              >
                {t.confirm}
              </button>
            </>
          ) : isError ? (
            <button
              onClick={onClose}
              className="glow-btn px-6 py-2.5 rounded-xl text-xs font-bold text-white transition cursor-pointer"
            >
              닫기
            </button>
          ) : (
            <button
              onClick={onCancel}
              className={`px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                isLight
                  ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                  : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/20 text-rose-300'
              }`}
            >
              {t.cancel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

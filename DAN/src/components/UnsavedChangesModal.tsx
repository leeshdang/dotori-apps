import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language, Theme } from '../types';

interface UnsavedChangesModalProps {
  theme: Theme;
  lang: Language;
  isOpen: boolean;
  docTitle: string;
  onSaveAndClose: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export const UnsavedChangesModal: React.FC<UnsavedChangesModalProps> = ({
  theme,
  lang,
  isOpen,
  docTitle,
  onSaveAndClose,
  onDiscard,
  onCancel,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl relative flex flex-col transition-colors duration-150 ${
          isLight
            ? 'bg-white border border-slate-200 text-slate-800 shadow-slate-300/50'
            : 'bg-[#12131D] border border-white/15 text-gray-200'
        }`}
      >
        <button
          onClick={onCancel}
          className={`absolute top-4 right-4 p-2 rounded-xl transition cursor-pointer ${
            isLight
              ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
              : 'text-gray-400 hover:text-white hover:bg-white/10'
          }`}
          title={t.cancel}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/30">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <h2 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {t.unsavedTitle}
          </h2>
        </div>

        <p className={`text-xs sm:text-sm leading-relaxed mb-6 ${isLight ? 'text-slate-600' : 'text-gray-300'}`}>
          <strong className={isLight ? 'text-slate-900' : 'text-white'}>
            &ldquo;{docTitle}&rdquo;
          </strong>{' '}
          {t.unsavedMessage}
        </p>

        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-gray-300'
            }`}
          >
            {t.cancel}
          </button>

          <button
            onClick={onDiscard}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              isLight
                ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
                : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 text-rose-300'
            }`}
          >
            {t.discardChanges}
          </button>

          <button
            onClick={onSaveAndClose}
            className="glow-btn px-4 py-2 rounded-xl text-xs font-bold text-white transition cursor-pointer"
          >
            {t.saveAndClose}
          </button>
        </div>
      </div>
    </div>
  );
};

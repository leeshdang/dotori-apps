import React from 'react';
import { Plus, X } from 'lucide-react';
import { translations } from '../i18n/translations';
import { DocumentTab, Language, Theme } from '../types';

interface DocumentTabBarProps {
  theme: Theme;
  lang: Language;
  tabs: DocumentTab[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onNewTab: () => void;
  onCloseTab: (tabId: string) => void;
}

export const DocumentTabBar: React.FC<DocumentTabBarProps> = ({
  theme,
  lang,
  tabs,
  activeTabId,
  onSelectTab,
  onNewTab,
  onCloseTab,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  return (
    <div
      className={`no-print h-10 px-3 flex items-center gap-1.5 border-b overflow-x-auto shrink-0 select-none ${
        isLight
          ? 'bg-slate-100/90 border-slate-200 text-slate-700'
          : 'bg-[#090A10]/85 border-white/10 text-gray-300'
      }`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId;
        const badge = (tab.doc.sourceFormat || 'new').toUpperCase();
        const title = tab.doc.title || tab.doc.sourceFileName || t.untitledDoc;

        return (
          <div
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectTab(tab.id)}
            className={`group flex items-center gap-2 h-8 px-2.5 rounded-xl border text-xs transition cursor-pointer shrink-0 max-w-[230px] ${
              isActive
                ? isLight
                  ? 'bg-white border-indigo-300 text-slate-900 shadow-xs font-semibold'
                  : 'bg-[#12131D] border-pink-500/40 text-white shadow-xs font-semibold'
                : isLight
                ? 'bg-slate-200/60 border-transparent hover:bg-white/80 text-slate-600'
                : 'bg-white/5 border-transparent hover:bg-white/10 text-gray-400 hover:text-gray-200'
            }`}
            title={title}
          >
            <span
              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                isActive
                  ? isLight
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-pink-500/20 text-pink-300'
                  : isLight
                  ? 'bg-slate-300/70 text-slate-600'
                  : 'bg-white/10 text-gray-400'
              }`}
            >
              {badge}
            </span>

            <span className="truncate max-w-[140px]">{title}</span>

            {tab.isDirty && (
              <span
                className="w-2 h-2 rounded-full bg-pink-500 shrink-0"
                title={t.unsavedTitle}
              />
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
              className={`p-0.5 rounded-md transition cursor-pointer shrink-0 ${
                isLight
                  ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                  : 'text-gray-500 hover:text-rose-400 hover:bg-white/10'
              }`}
              title={t.closeTabTooltip}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}

      <button
        type="button"
        onClick={onNewTab}
        className={`h-7 w-7 rounded-lg flex items-center justify-center border transition cursor-pointer shrink-0 ${
          isLight
            ? 'bg-white/80 hover:bg-white border-slate-200 text-slate-600 hover:text-indigo-600'
            : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-400 hover:text-white'
        }`}
        title={t.newTabTooltip}
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};

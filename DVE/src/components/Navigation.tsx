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

import React from 'react';
import {
  Scissors,
  Wand2,
  Type,
  Music2,
  LayoutTemplate,
  Smile,
  Layers,
  Sparkles,
  Share2,
} from 'lucide-react';
import { TabType } from '../types';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

interface TabItem {
  id: TabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const tabs: TabItem[] = [
    { id: 'edit', label: '편집', icon: Scissors },
    { id: 'filters', label: '필터', icon: Wand2 },
    { id: 'subtitles', label: '자막', icon: Type },
    { id: 'audio', label: '오디오', icon: Music2 },
    { id: 'templates', label: '템플릿', icon: LayoutTemplate, badge: 'HOT' },
    { id: 'stickers', label: '스티커', icon: Smile },
    { id: 'chromakey', label: '크로마키', icon: Layers },
    { id: 'export', label: '내보내기', icon: Share2 },
  ];

  return (
    <nav className="w-full bg-[#10111a]/90 backdrop-blur-xl border-t border-white/10 px-2 py-2 flex items-center justify-around sm:justify-center sm:gap-2 overflow-x-auto custom-scrollbar select-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex flex-col items-center justify-center min-w-[56px] sm:min-w-[70px] py-1.5 px-2 rounded-2xl transition-all cursor-pointer group ${
              isActive
                ? 'bg-pink-500/15 text-pink-400 font-bold border border-pink-500/30 shadow-md shadow-pink-500/10'
                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            {/* Notification Badge */}
            {tab.badge && (
              <span className="absolute -top-1 -right-0.5 px-1 py-0.2 text-[9px] font-black tracking-tighter rounded-full bg-gradient-to-r from-pink-500 to-indigo-500 text-white shadow-sm">
                {tab.badge}
              </span>
            )}

            <Icon
              className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-pink-400' : 'text-gray-400 group-hover:text-gray-200'
              }`}
            />
            <span className="text-[11px] mt-1 tracking-tight">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

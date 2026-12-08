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
  Video,
  Camera,
  Crop,
  FolderHeart,
  Sliders,
  ShieldCheck,
} from 'lucide-react';
import { TabType } from '../types';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isRecording?: boolean;
  theme?: 'dotori' | 'fresh-white';
}

interface TabItem {
  id: TabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  isDanger?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  isRecording = false,
  theme = 'fresh-white',
}) => {
  const isLight = theme === 'fresh-white';
  const tabs: TabItem[] = [
    { id: 'record', label: '녹화 스튜디오', icon: Video, badge: isRecording ? 'REC' : '4K 120' },
    { id: 'pip', label: '웹캠 PIP·크로마키', icon: Camera, badge: 'PIP' },
    { id: 'library', label: '보관함·GIF', icon: FolderHeart },
    { id: 'settings', label: '품질 설정', icon: Sliders },
    { id: 'legal', label: '라이선스 공지', icon: ShieldCheck },
  ];

  return (
    <nav
      className={`w-full shrink-0 backdrop-blur-xl border-t px-2 py-2 flex items-center justify-around sm:justify-center sm:gap-2 overflow-x-auto custom-scrollbar select-none z-30 shadow-lg ${
        isLight
          ? 'bg-white/95 border-slate-200/80 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]'
          : 'bg-[#10111a]/95 border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.5)]'
      }`}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex flex-col items-center justify-center min-w-[58px] sm:min-w-[80px] py-1.5 px-2 rounded-2xl transition-all cursor-pointer group ${
              isActive
                ? 'bg-pink-500/15 text-pink-500 font-bold border border-pink-500/30 shadow-md shadow-pink-500/10'
                : isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            {/* Notification Badge */}
            {tab.badge && (
              <span
                className={`absolute -top-1 -right-0.5 px-1.5 py-0.2 text-[8px] font-black tracking-tight rounded-full text-white shadow-sm ${
                  tab.id === 'record' && isRecording
                    ? 'bg-red-500 animate-pulse'
                    : 'bg-gradient-to-r from-pink-500 to-indigo-500'
                }`}
              >
                {tab.badge}
              </span>
            )}

            <Icon
              className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                isActive
                  ? 'text-pink-500'
                  : isLight
                  ? 'text-slate-500 group-hover:text-slate-800'
                  : 'text-gray-400 group-hover:text-gray-200'
              }`}
            />
            <span className="text-[11px] mt-1 tracking-tight whitespace-nowrap">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

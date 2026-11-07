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
  LayoutTemplate,
  Sparkles,
  Zap,
  Coffee,
  PackageCheck,
  Film,
  Lightbulb,
  CheckCircle2,
} from 'lucide-react';
import { TemplatePreset } from '../../types';
import { TEMPLATE_PRESETS } from '../../utils/sampleAssets';

interface TemplatesPanelProps {
  onApplyTemplate: (preset: TemplatePreset) => void;
}

export const TemplatesPanel: React.FC<TemplatesPanelProps> = ({ onApplyTemplate }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Coffee':
        return <Coffee className="w-5 h-5 text-amber-400" />;
      case 'Zap':
        return <Zap className="w-5 h-5 text-pink-400" />;
      case 'PackageCheck':
        return <PackageCheck className="w-5 h-5 text-sky-400" />;
      case 'Film':
        return <Film className="w-5 h-5 text-indigo-400" />;
      case 'Lightbulb':
        return <Lightbulb className="w-5 h-5 text-yellow-300" />;
      default:
        return <Sparkles className="w-5 h-5 text-pink-400" />;
    }
  };

  return (
    <div className="space-y-6 text-sm text-gray-200">
      <div>
        <h4 className="font-bold text-gray-200 flex items-center gap-2">
          <LayoutTemplate className="w-4 h-4 text-pink-400" />
          원클릭 숏폼 템플릿 프리셋
        </h4>
        <p className="text-xs text-gray-400 mt-1">
          초보자도 클릭 한 번으로 자막 스타일, 필터, 재생 속도, BGM이 완벽하게 세팅됩니다.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {TEMPLATE_PRESETS.map((tpl) => (
          <div
            key={tpl.id}
            className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-pink-500/50 transition-all flex flex-col justify-between group shadow-sm hover:shadow-xl hover:shadow-pink-500/10 cursor-pointer"
            onClick={() => onApplyTemplate(tpl)}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-xl bg-white/10">{getIcon(tpl.iconName)}</div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                    {tpl.badge}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300">
                    {tpl.category}
                  </span>
                </div>
              </div>

              <h5 className="font-bold text-sm text-white group-hover:text-pink-400 transition">
                {tpl.name}
              </h5>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">{tpl.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400">
              <div className="flex items-center gap-2">
                <span className="bg-black/30 px-2 py-0.5 rounded text-gray-300">
                  {tpl.aspectRatio}
                </span>
                <span className="bg-black/30 px-2 py-0.5 rounded text-gray-300">
                  {tpl.speed}x 속도
                </span>
              </div>

              <button className="flex items-center gap-1 text-pink-400 font-bold group-hover:translate-x-0.5 transition">
                <span>적용하기</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

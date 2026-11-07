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
import { MonitorDown, X, Globe, Check, Download, ExternalLink, Sparkles } from 'lucide-react';

interface InstallModalProps {
  onClose: () => void;
  onTriggerPwaInstall?: () => void;
  canInstallPwa?: boolean;
  onOpenWpfStudio: () => void;
}

export const InstallModal: React.FC<InstallModalProps> = ({
  onClose,
  onTriggerPwaInstall,
  canInstallPwa,
  onOpenWpfStudio,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-xl bg-neutral-900 border border-neutral-700 rounded-2xl shadow-2xl overflow-hidden text-neutral-200">
        {/* Header */}
        <div className="h-13 px-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/80">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-600/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-sm">
              🌰
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-100 flex items-center gap-2">
                <span>Dotori Image Viewer 설치 및 바로가기 안내</span>
              </h3>
              <p className="text-[11px] text-neutral-400">
                SDK나 복잡한 설치 없이 누구나 바탕화면에서 바로 사용하는 2가지 방법
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs text-neutral-300">
          {/* Option 1: PWA Desktop Install */}
          <div className="p-4 rounded-xl bg-neutral-800/80 border border-amber-600/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-neutral-100 flex items-center gap-1.5 text-sm">
                <MonitorDown className="w-4 h-4 text-amber-400" />
                1. 윈도우 바탕화면 단독 앱으로 설치 (추천)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                무설치 0초
              </span>
            </div>
            <p className="text-neutral-300 leading-relaxed">
              브라우저 상단의 주소창 우측 <strong>[앱 설치 ⊕]</strong> 아이콘을 누르면, 컴퓨터에 별도 프로그램이나 SDK를 깔지 않고도 윈도우 바탕화면과 작업표시줄에 <strong>'Dotori Image Viewer'</strong> 독립 앱이 생성됩니다.
            </p>

            {canInstallPwa ? (
              <button
                onClick={() => {
                  if (onTriggerPwaInstall) onTriggerPwaInstall();
                }}
                className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <MonitorDown className="w-4 h-4" />
                <span>지금 바탕화면에 즉시 설치하기</span>
              </button>
            ) : (
              <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed">
                💡 <strong>설치 방법</strong>: 지금 보고 계신 크롬/엣지 브라우저의 <strong>주소창 맨 우측 [컴퓨터/화살표 설치 아이콘]</strong> 또는 브라우저 메뉴 [⋮] &gt; [앱 설치]를 클릭하시면 바탕화면에 설치됩니다.
              </div>
            )}
          </div>

          {/* Option 2: Standalone Windows Launcher without SDK */}
          <div className="p-4 rounded-xl bg-neutral-800/60 border border-neutral-700/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-neutral-100 flex items-center gap-1.5 text-sm">
                <Download className="w-4 h-4 text-amber-400" />
                2. 무설치 런처 및 단일 실행 파일 배포 패키지
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800">
                완전 독립형
              </span>
            </div>
            <p className="text-neutral-300 leading-relaxed">
              압축 파일 내의 <strong>DotoriImageViewer.bat</strong>을 실행하면 빌드나 SDK 설치 없이 0초 만에 윈도우 단독 앱 창으로 열립니다. 일반 배포용 단일 <strong className="text-amber-300">DotoriImageViewer.exe</strong> 생성 가이드도 함께 제공됩니다.
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenWpfStudio();
              }}
              className="w-full py-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-100 font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>무설치 런처 및 C# WPF 패키지 다운로드 (.zip)</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="h-12 px-5 border-t border-neutral-800 bg-neutral-950/60 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

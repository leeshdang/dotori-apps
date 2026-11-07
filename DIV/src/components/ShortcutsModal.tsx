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
import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ onClose }) => {
  const shortcutList = [
    { key: 'F / F11', desc: '전체화면 프레젠테이션 (메뉴 숨김 & 이미지만 표시)' },
    { key: 'Esc', desc: '전체화면 종료 / 슬라이드쇼 정지' },
    { key: '/ 또는 0', desc: '원본 크기 100% 맞춤 (1:1 픽셀 매칭)' },
    { key: 'Num 3 / PageDown', desc: '다음 이미지 탐색' },
    { key: 'Num 9 / PageUp', desc: '이전 이미지 탐색' },
    { key: 'Num 4 / 6 / 8 / 2', desc: '좌 / 우 / 상 / 하 화면 패닝 (이동)' },
    { key: 'Num 5 / Enter / *', desc: '화면 크기에 이미지 자동 맞춤' },
    { key: '← / → / Space', desc: '이전 / 다음 이미지 탐색' },
    { key: 'Backspace', desc: '이전 이미지 탐색' },
    { key: 'F5', desc: '슬라이드쇼 시작 / 일시정지' },
    { key: 'H / V', desc: '좌우 반전 / 상하 반전 (대칭 미러링)' },
    { key: 'T', desc: '하단 섬네일 목록 내리기 / 보기 토글' },
    { key: 'R / L', desc: '시계 / 반시계 90° 회전' },
    { key: '+ / -', desc: '화면 확대 / 축소 (마우스 휠 가능)' },
    { key: '마우스 더블클릭', desc: '전체화면 토글 (오직 이미지만 표시)' },
    { key: 'Ctrl + O', desc: '이미지 파일 열기' },
    { key: 'Ctrl + S', desc: '이미지 저장 / 내보내기' },
    { key: 'E', desc: '이미지 편집 스튜디오 토글' },
    { key: 'B', desc: '선택 이미지 일괄 처리 (Batch Process)' },
    { key: 'C', desc: '자르기(Crop) 모드 토글' },
    { key: 'P', desc: '색상 스포이드 / 10배율 돋보기 토글' },
    { key: 'I', desc: '파일 상세 정보 & EXIF 토글' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-lg bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl p-5 text-neutral-200">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-sm text-neutral-100">Windows 단축키 안내</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto py-3 space-y-2 text-xs divide-y divide-neutral-800/60">
          {shortcutList.map((sc) => (
            <div key={sc.key} className="flex items-center justify-between pt-2">
              <span className="text-neutral-400">{sc.desc}</span>
              <kbd className="px-2 py-1 bg-neutral-800 border border-neutral-700 rounded font-mono text-[11px] text-blue-300 shadow-sm">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-neutral-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

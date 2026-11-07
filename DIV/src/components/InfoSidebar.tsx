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

import React, { useState, useEffect } from 'react';
import { ImageItem, HistogramData } from '../types/image';
import { formatBytes, calculateHistogram, extractDominantColors, loadImageElement } from '../utils/imageProcessing';
import { 
  Info, 
  X, 
  Camera, 
  BarChart2, 
  Palette, 
  Copy, 
  Check, 
  Calendar, 
  Compass, 
  MapPin, 
  SlidersHorizontal,
  Clock,
  Layers,
  Sparkles,
  HelpCircle
} from 'lucide-react';

interface InfoSidebarProps {
  currentImage: ImageItem | null;
  onClose: () => void;
}

export const InfoSidebar: React.FC<InfoSidebarProps> = ({ currentImage, onClose }) => {
  const [histogram, setHistogram] = useState<HistogramData | null>(null);
  const [dominantColors, setDominantColors] = useState<string[]>([]);
  const [activeChannel, setActiveChannel] = useState<'all' | 'r' | 'g' | 'b' | 'lum'>('all');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedExif, setCopiedExif] = useState(false);

  useEffect(() => {
    if (!currentImage) return;

    let isCancelled = false;

    const compute = async () => {
      try {
        const img = await loadImageElement(currentImage.src);
        if (isCancelled) return;

        const canvas = document.createElement('canvas');
        canvas.width = Math.min(400, img.naturalWidth || img.width);
        canvas.height = Math.min(300, img.naturalHeight || img.height);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const hist = calculateHistogram(canvas);
          const colors = extractDominantColors(canvas);
          if (!isCancelled) {
            setHistogram(hist);
            setDominantColors(colors);
          }
        }
      } catch (e) {
        console.error('Failed to compute histogram', e);
      }
    };

    compute();

    return () => {
      isCancelled = true;
    };
  }, [currentImage?.src]);

  if (!currentImage) return null;

  const megapixels = ((currentImage.width * currentImage.height) / 1000000).toFixed(1);
  const aspectRatio = (currentImage.width / currentImage.height).toFixed(2);
  const exif = currentImage.exif;
  const hasExif = !!(exif && (exif.cameraModel || exif.cameraMake || exif.iso || exif.focalLength || exif.exposureTime || exif.dateTaken));

  const copyToClipboard = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const copyAllExifData = () => {
    if (!exif) return;
    const lines = [
      `[EXIF 촬영 메타데이터: ${currentImage.name}]`,
      exif.cameraMake ? `제조사: ${exif.cameraMake}` : '',
      exif.cameraModel ? `카메라 모델: ${exif.cameraModel}` : '',
      exif.lens ? `장착 렌즈: ${exif.lens}` : '',
      exif.focalLength ? `초점 거리: ${exif.focalLength}` : '',
      exif.fNumber ? `조리개: ${exif.fNumber}` : '',
      exif.exposureTime ? `셔터 스피드: ${exif.exposureTime}` : '',
      exif.iso ? `ISO 감도: ${exif.iso}` : '',
      exif.dateTaken ? `촬영 일시: ${exif.dateTaken}` : '',
      exif.colorSpace ? `색 공간: ${exif.colorSpace}` : '',
      exif.software ? `소프트웨어: ${exif.software}` : '',
      exif.gps ? `GPS 좌표: ${exif.gps.latitude}, ${exif.gps.longitude}` : '',
    ].filter(Boolean).join('\n');

    navigator.clipboard.writeText(lines);
    setCopiedExif(true);
    setTimeout(() => setCopiedExif(false), 1800);
  };

  return (
    <aside className="w-80 h-full bg-neutral-900 border-l border-neutral-800 flex flex-col z-30 select-none text-neutral-200 shrink-0">
      {/* Header */}
      <div className="h-11 px-3 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-xs text-neutral-100">이미지 세부 정보 & 분석</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
        {/* 1. File Properties */}
        <div>
          <span className="text-[11px] font-semibold text-neutral-400 mb-2 block">기본 파일 정보</span>
          <div className="bg-neutral-800/60 rounded-lg p-2.5 space-y-2 border border-neutral-700/40">
            <div className="flex justify-between">
              <span className="text-neutral-400">파일명</span>
              <span className="font-medium text-neutral-200 truncate max-w-[170px]" title={currentImage.name}>
                {currentImage.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">파일 형식</span>
              <span className="font-mono text-neutral-200">{currentImage.format}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">해상도</span>
              <span className="font-mono text-neutral-200">
                {currentImage.width} × {currentImage.height} px
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">화소수 / 비율</span>
              <span className="font-mono text-neutral-200">
                {megapixels} MP ({aspectRatio}:1)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">파일 크기</span>
              <span className="font-mono text-neutral-200">{formatBytes(currentImage.sizeBytes)}</span>
            </div>
          </div>
        </div>

        {/* 2. DEDICATED SECTION: Camera & Extracted EXIF Metadata */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-neutral-300 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-blue-400" />
              <span>카메라 & EXIF 촬영 메타데이터</span>
            </span>

            {hasExif ? (
              <button
                onClick={copyAllExifData}
                title="EXIF 정보 클립보드에 복사"
                className="flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 px-1.5 py-0.5 rounded hover:bg-neutral-800 cursor-pointer transition-colors"
              >
                {copiedExif ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedExif ? '복사됨' : '복사'}</span>
              </button>
            ) : (
              <span className="text-[10px] text-neutral-500 font-mono">기본 태그</span>
            )}
          </div>

          {hasExif && exif ? (
            <div className="space-y-2.5">
              {/* Highlight Cards Grid: Camera Model, Focal Length, ISO, Capture Date */}
              <div className="grid grid-cols-2 gap-1.5">
                {/* 1. Camera Model */}
                <div className="bg-neutral-800/80 border border-neutral-700/60 rounded-lg p-2 flex flex-col justify-between">
                  <div className="flex items-center gap-1 text-[10px] text-neutral-400 mb-1">
                    <Camera className="w-3 h-3 text-blue-400" />
                    <span>카메라 기종</span>
                  </div>
                  <div className="font-semibold text-neutral-100 text-[11px] truncate" title={exif.cameraModel || exif.cameraMake || '알 수 없음'}>
                    {exif.cameraModel || exif.cameraMake || '카메라 정보 없음'}
                  </div>
                  <div className="text-[9px] text-neutral-500 truncate mt-0.5">
                    {exif.cameraMake ? `${exif.cameraMake}` : '제조사 미지정'}
                  </div>
                </div>

                {/* 2. Focal Length */}
                <div className="bg-neutral-800/80 border border-neutral-700/60 rounded-lg p-2 flex flex-col justify-between">
                  <div className="flex items-center gap-1 text-[10px] text-neutral-400 mb-1">
                    <Compass className="w-3 h-3 text-amber-400" />
                    <span>초점 거리 (Focal)</span>
                  </div>
                  <div className="font-semibold text-neutral-100 text-[11px] font-mono">
                    {exif.focalLength || '미지정'}
                  </div>
                  <div className="text-[9px] text-neutral-500 truncate mt-0.5">
                    {exif.lens ? exif.lens.split(' ')[0] : '렌즈'}
                  </div>
                </div>

                {/* 3. ISO Speed */}
                <div className="bg-neutral-800/80 border border-neutral-700/60 rounded-lg p-2 flex flex-col justify-between">
                  <div className="flex items-center gap-1 text-[10px] text-neutral-400 mb-1">
                    <SlidersHorizontal className="w-3 h-3 text-emerald-400" />
                    <span>ISO 감도</span>
                  </div>
                  <div className="font-semibold text-neutral-100 text-[11px] font-mono">
                    {exif.iso ? `ISO ${exif.iso}` : '자동 / 미지정'}
                  </div>
                  <div className="text-[9px] text-neutral-500 truncate mt-0.5">
                    {exif.fNumber ? `조리개 ${exif.fNumber}` : '센서 게인'}
                  </div>
                </div>

                {/* 4. Capture Date */}
                <div className="bg-neutral-800/80 border border-neutral-700/60 rounded-lg p-2 flex flex-col justify-between">
                  <div className="flex items-center gap-1 text-[10px] text-neutral-400 mb-1">
                    <Calendar className="w-3 h-3 text-purple-400" />
                    <span>촬영 일시 (Date)</span>
                  </div>
                  <div className="font-semibold text-neutral-100 text-[10px] font-mono truncate" title={exif.dateTaken || ''}>
                    {exif.dateTaken ? exif.dateTaken.split(' ')[0] : '일시 없음'}
                  </div>
                  <div className="text-[9px] text-neutral-500 font-mono truncate mt-0.5">
                    {exif.dateTaken && exif.dateTaken.split(' ')[1] ? exif.dateTaken.split(' ')[1] : '시간'}
                  </div>
                </div>
              </div>

              {/* Extended EXIF Details List */}
              <div className="bg-neutral-800/60 rounded-lg p-2.5 space-y-2 border border-neutral-700/40 font-mono text-[11px]">
                {exif.exposureTime && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-sans">셔터 속도</span>
                    <span className="text-neutral-200 font-medium">{exif.exposureTime}</span>
                  </div>
                )}
                {exif.fNumber && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-sans">조리개 수치</span>
                    <span className="text-neutral-200 font-medium">{exif.fNumber}</span>
                  </div>
                )}
                {exif.lens && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-sans">장착 렌즈</span>
                    <span className="text-neutral-200 truncate max-w-[150px]" title={exif.lens}>
                      {exif.lens}
                    </span>
                  </div>
                )}
                {exif.dateTaken && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-sans">정밀 촬영 시각</span>
                    <span className="text-neutral-200 text-[10px]">{exif.dateTaken}</span>
                  </div>
                )}
                {exif.colorSpace && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-sans">색 공간 (Gamut)</span>
                    <span className="text-neutral-200">{exif.colorSpace}</span>
                  </div>
                )}
                {exif.software && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-sans">소프트웨어/엔진</span>
                    <span className="text-neutral-200 truncate max-w-[140px]" title={exif.software}>
                      {exif.software}
                    </span>
                  </div>
                )}
                {exif.gps && (
                  <div className="flex justify-between items-center pt-1 border-t border-neutral-700/50">
                    <span className="text-neutral-400 font-sans flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-red-400" />
                      <span>GPS 위치</span>
                    </span>
                    <span className="text-blue-300 text-[10px]">
                      {exif.gps.latitude}°, {exif.gps.longitude}°
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Fallback Card when image has no embedded camera EXIF */
            <div className="bg-neutral-800/40 rounded-lg p-3 border border-neutral-800 space-y-2">
              <div className="flex items-center gap-2 text-neutral-400">
                <HelpCircle className="w-4 h-4 text-neutral-500 shrink-0" />
                <span className="text-[11px] font-medium text-neutral-300">카메라 EXIF 헤더 없음</span>
              </div>
              <p className="text-[10px] text-neutral-400 leading-relaxed">
                웹용 압축 이미지이거나 캡처/그래픽 파일로 카메라 촬영 정보가 생략되었습니다.
              </p>
              <div className="bg-neutral-900/60 rounded p-2 text-[10px] space-y-1 font-mono text-neutral-400">
                <div className="flex justify-between">
                  <span>파일 최종 수정:</span>
                  <span className="text-neutral-200">
                    {currentImage.lastModified ? new Date(currentImage.lastModified).toLocaleDateString('ko-KR') : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>종횡비:</span>
                  <span className="text-neutral-200">{aspectRatio}:1</span>
                </div>
                <div className="flex justify-between">
                  <span>디코딩 모드:</span>
                  <span className="text-neutral-200">WIC 24-bit sRGB</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Live RGB Histogram */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-neutral-400 flex items-center gap-1.5">
              <BarChart2 className="w-3.5 h-3.5 text-blue-400" />
              <span>실시간 RGB 히스토그램</span>
            </span>

            {/* Channel Switcher */}
            <div className="flex items-center gap-1 bg-neutral-800 p-0.5 rounded text-[10px]">
              <button
                onClick={() => setActiveChannel('all')}
                className={`px-1.5 py-0.5 rounded ${activeChannel === 'all' ? 'bg-neutral-700 text-white font-medium' : 'text-neutral-400'}`}
              >
                RGB
              </button>
              <button
                onClick={() => setActiveChannel('r')}
                className={`px-1.5 py-0.5 rounded ${activeChannel === 'r' ? 'bg-red-950 text-red-300 font-medium' : 'text-neutral-400'}`}
              >
                R
              </button>
              <button
                onClick={() => setActiveChannel('g')}
                className={`px-1.5 py-0.5 rounded ${activeChannel === 'g' ? 'bg-green-950 text-green-300 font-medium' : 'text-neutral-400'}`}
              >
                G
              </button>
              <button
                onClick={() => setActiveChannel('b')}
                className={`px-1.5 py-0.5 rounded ${activeChannel === 'b' ? 'bg-blue-950 text-blue-300 font-medium' : 'text-neutral-400'}`}
              >
                B
              </button>
            </div>
          </div>

          <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-2 h-32 flex items-end justify-between relative overflow-hidden">
            {histogram ? (
              <svg className="w-full h-full" viewBox="0 0 256 100" preserveAspectRatio="none">
                {/* Red Channel */}
                {(activeChannel === 'all' || activeChannel === 'r') && (
                  <path
                    d={`M 0 100 ${histogram.r.map((v, i) => `L ${i} ${100 - (v / histogram.maxBin) * 95}`).join(' ')} L 256 100 Z`}
                    fill="rgba(239, 68, 68, 0.35)"
                    stroke="#ef4444"
                    strokeWidth="0.8"
                  />
                )}
                {/* Green Channel */}
                {(activeChannel === 'all' || activeChannel === 'g') && (
                  <path
                    d={`M 0 100 ${histogram.g.map((v, i) => `L ${i} ${100 - (v / histogram.maxBin) * 95}`).join(' ')} L 256 100 Z`}
                    fill="rgba(34, 197, 94, 0.3)"
                    stroke="#22c55e"
                    strokeWidth="0.8"
                  />
                )}
                {/* Blue Channel */}
                {(activeChannel === 'all' || activeChannel === 'b') && (
                  <path
                    d={`M 0 100 ${histogram.b.map((v, i) => `L ${i} ${100 - (v / histogram.maxBin) * 95}`).join(' ')} L 256 100 Z`}
                    fill="rgba(59, 130, 246, 0.35)"
                    stroke="#3b82f6"
                    strokeWidth="0.8"
                  />
                )}
              </svg>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-neutral-600 text-[10px]">
                히스토그램 계산 중...
              </div>
            )}
          </div>
        </div>

        {/* 4. Dominant Color Palette */}
        <div>
          <span className="text-[11px] font-semibold text-neutral-400 mb-2 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-blue-400" />
            <span>주요 색상 팔레트</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            {dominantColors.map((hex) => (
              <button
                key={hex}
                onClick={() => copyToClipboard(hex)}
                className="group p-1.5 bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700/60 rounded flex items-center gap-2 cursor-pointer transition-colors"
                title={`${hex} 클릭하여 복사`}
              >
                <div
                  className="w-5 h-5 rounded border border-neutral-600 shrink-0"
                  style={{ backgroundColor: hex }}
                />
                <span className="font-mono text-[10px] text-neutral-300 truncate">
                  {copiedHex === hex ? '복사됨!' : hex}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};


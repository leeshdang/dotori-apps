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

import React, { useRef, useState, useEffect } from 'react';
import { 
  Stamp, 
  PenTool, 
  Upload, 
  Trash2, 
  Download, 
  RotateCcw,
  Check
} from 'lucide-react';
import { LoadedFile, PDFPageInfo, Language, AppTheme } from '../types';
import { translations } from '../i18n/translations';
import { stampPdf, downloadFile } from '../utils/pdfEngine';

interface StampPanelProps {
  files: LoadedFile[];
  pages: PDFPageInfo[];
  lang: Language;
  theme: AppTheme;
  setStatus: (status: 'ready' | 'busy' | 'done' | 'failed') => void;
}

export const StampPanel: React.FC<StampPanelProps> = ({
  files,
  pages,
  lang,
  theme,
  setStatus,
}) => {
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const [selectedPageIndex, setSelectedPageIndex] = useState<number>(0);
  const [stampDataUrl, setStampDataUrl] = useState<string | null>(null);
  const [stampPos, setStampPos] = useState<{ x: number; y: number; width: number; height: number }>({
    x: 65,
    y: 75,
    width: 20,
    height: 15,
  });

  const [isDrawing, setIsDrawing] = useState(false);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stampImageInputRef = useRef<HTMLInputElement>(null);

  const activePage = pages[selectedPageIndex] || pages[0];
  const activeFile = files.find((f) => f.id === activePage?.fileId) || files[0];

  // Signature Pad Drawing
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#D92635'; // Signature Red
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const applyCanvasSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setStampDataUrl(dataUrl);
    setShowSignaturePad(false);
  };

  const handleStampImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setStampDataUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSaveStampedPdf = async () => {
    if (!activeFile || !stampDataUrl) return;

    try {
      setStatus('busy');
      const originalPageIndex = activePage.originalPageIndex;
      const stampedPdfBytes = await stampPdf(
        activeFile.data,
        originalPageIndex,
        stampDataUrl,
        stampPos
      );

      downloadFile(stampedPdfBytes, `stamped_${activeFile.name}`);
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  return (
    <div className="flex flex-col h-full gap-4 max-w-5xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <Stamp className="w-5 h-5 text-pink-500" />
            <span>{t.stampTitle}</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {t.stampSubtitle}
          </p>
        </div>

        {/* Stamp Actions */}
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={stampImageInputRef}
            onChange={handleStampImageUpload}
            accept="image/png,image/jpeg"
            className="hidden"
          />

          <button
            onClick={() => stampImageInputRef.current?.click()}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              isLight ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50' : 'bg-white/5 border-white/10 text-gray-200 hover:bg-white/10'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>{t.uploadStampImage}</span>
          </button>

          <button
            onClick={() => setShowSignaturePad(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-pink-500/15 text-pink-400 border border-pink-500/30 hover:bg-pink-500/25 transition cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{t.drawSignature}</span>
          </button>
        </div>
      </div>

      {pages.length === 0 ? (
        <div className={`p-8 rounded-3xl border text-center ${
          isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-[#12131D] border-white/10 text-gray-400'
        }`}>
          {t.noFilesLoaded}
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 min-h-0">
          {/* Left Column: Page Selection List */}
          <div className={`p-3 rounded-2xl border flex flex-col overflow-hidden ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#12131D] border-white/10'
          }`}>
            <span className="text-xs font-semibold text-gray-400 mb-2">
              날인할 페이지 선택:
            </span>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {pages.map((p, idx) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPageIndex(idx)}
                  className={`flex items-center gap-2.5 p-2 rounded-xl border cursor-pointer transition ${
                    selectedPageIndex === idx
                      ? 'border-pink-500 bg-pink-500/10'
                      : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/5 hover:bg-white/5'
                  }`}
                >
                  <span className="font-mono text-xs font-bold w-5 text-center">
                    {idx + 1}
                  </span>
                  <div className="w-10 h-12 rounded bg-black/10 overflow-hidden flex items-center justify-center">
                    <img src={p.thumbnailUrl} alt="" className="max-h-full max-w-full object-contain" />
                  </div>
                  <span className="text-xs truncate flex-1">{p.fileName}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Center Column: Live Stamp Preview Canvas */}
          <div className={`md:col-span-2 p-4 rounded-2xl border flex flex-col items-center justify-between relative ${
            isLight ? 'bg-slate-100/70 border-slate-200' : 'bg-[#0E0F17] border-white/10'
          }`}>
            <div className="relative max-h-[460px] aspect-3/4 bg-white shadow-xl rounded-lg overflow-hidden border border-slate-300">
              {activePage && (
                <img
                  src={activePage.thumbnailUrl}
                  alt="Page Preview"
                  className="w-full h-full object-contain select-none pointer-events-none"
                />
              )}

              {/* Draggable & Resizable Stamp Overlay */}
              {stampDataUrl && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${stampPos.x}%`,
                    top: `${stampPos.y}%`,
                    width: `${stampPos.width}%`,
                    height: `${stampPos.height}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="border-2 border-dashed border-pink-500 bg-pink-500/5 cursor-move flex items-center justify-center group"
                  onMouseDown={(e) => {
                    const parent = e.currentTarget.parentElement?.getBoundingClientRect();
                    if (!parent) return;
                    const onMouseMove = (moveEvent: MouseEvent) => {
                      const newX = Math.max(5, Math.min(95, ((moveEvent.clientX - parent.left) / parent.width) * 100));
                      const newY = Math.max(5, Math.min(95, ((moveEvent.clientY - parent.top) / parent.height) * 100));
                      setStampPos((prev) => ({ ...prev, x: newX, y: newY }));
                    };
                    const onMouseUp = () => {
                      window.removeEventListener('mousemove', onMouseMove);
                      window.removeEventListener('mouseup', onMouseUp);
                    };
                    window.addEventListener('mousemove', onMouseMove);
                    window.addEventListener('mouseup', onMouseUp);
                  }}
                >
                  <img
                    src={stampDataUrl}
                    alt="Stamp"
                    className="max-h-full max-w-full object-contain pointer-events-none"
                  />
                  {/* Remove Stamp badge */}
                  <button
                    onClick={() => setStampDataUrl(null)}
                    className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-500 text-white shadow-md opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Controls bottom toolbar */}
            <div className="w-full flex items-center justify-between pt-3 mt-2 border-t border-gray-400/20">
              <span className="text-[11px] text-gray-400">
                {stampDataUrl ? t.stampGuide : '도장 이미지나 서명을 먼저 추가해 주세요.'}
              </span>

              <button
                onClick={handleSaveStampedPdf}
                disabled={!stampDataUrl}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-md shadow-pink-500/20 hover:opacity-95 disabled:opacity-40 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.saveStampedPdf}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Signature Pad Modal */}
      {showSignaturePad && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`p-5 rounded-2xl border max-w-md w-full shadow-2xl ${
            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#12131D] border-white/10 text-white'
          }`}>
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-pink-500" />
              <span>{t.drawSignature}</span>
            </h3>

            <div className="border border-slate-300 rounded-xl bg-white overflow-hidden shadow-inner mb-4">
              <canvas
                ref={canvasRef}
                width={380}
                height={180}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="w-full h-44 cursor-crosshair"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={clearCanvas}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gray-500/20 text-gray-400 hover:text-white transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.clearSignature}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSignaturePad(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-400 hover:bg-black/10 transition"
                >
                  {t.close}
                </button>
                <button
                  onClick={applyCanvasSignature}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-md shadow-pink-500/20"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.applySignature}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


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

import React, { useState, useEffect, useRef } from 'react';
import { 
  ImageItem, 
  FilterSettings, 
  TransformSettings, 
  CropRect, 
  WatermarkSettings 
} from '../types/image';
import { 
  loadImageElement, 
  processImageToCanvas, 
  formatBytes 
} from '../utils/imageProcessing';
import { Download, X, FileImage, Sliders, FolderOpen } from 'lucide-react';

interface ExportModalProps {
  currentImage: ImageItem | null;
  currentFolderPath?: string | null;
  existingNames?: string[];
  savedFolder?: string;
  onSavedFolderChange?: (folder: string) => void;
  onExportSaved?: (saved: {
    filePath?: string;
    directory?: string;
    name: string;
    dataUrl: string;
    width: number;
    height: number;
    sizeBytes: number;
    format: ImageItem['format'];
  }) => void;
  filters: FilterSettings;
  transform: TransformSettings;
  cropRect: CropRect | null;
  watermark: WatermarkSettings;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  currentImage,
  currentFolderPath,
  existingNames = [],
  savedFolder,
  onSavedFolderChange,
  onExportSaved,
  filters,
  transform,
  cropRect,
  watermark,
  onClose,
}) => {
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState(1.0); // 100% 품질 기본값
  const [selectedFolder, setSelectedFolder] = useState<string>(() => {
    return savedFolder || currentFolderPath || currentImage?.folderPath || '';
  });
  const [filename, setFilename] = useState(() => {
    if (!currentImage) return 'Exported_Image_edit';
    const rawBase = currentImage.name.substring(0, currentImage.name.lastIndexOf('.')) || currentImage.name;
    const editStem = rawBase.replace(/_edit(?:\(\d+\))?$/i, '') + '_edit';
    const lowerSet = new Set(existingNames.map((n) => n.toLowerCase()));
    const defaultExt = 'jpg';
    if (!lowerSet.has(`${editStem}.${defaultExt}`.toLowerCase())) {
      return editStem;
    }
    let idx = 1;
    while (lowerSet.has(`${editStem}(${idx}).${defaultExt}`.toLowerCase())) {
      idx++;
    }
    return `${editStem}(${idx})`;
  });
  const [isExporting, setIsExporting] = useState(false);

  if (!currentImage) return null;

  const handleSelectFolder = async () => {
    const native = (window as any).dotoriNative;
    if (native?.chooseDirectory) {
      const res = await native.chooseDirectory({ initialDirectory: selectedFolder });
      if (res && res.success && res.folderPath) {
        setSelectedFolder(res.folderPath);
        onSavedFolderChange?.(res.folderPath);
      }
    }
  };

  const handleDownloadRef = useRef<(() => Promise<void>) | null>(null);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      const img = await loadImageElement(currentImage.src);
      const canvas = await processImageToCanvas(
        img,
        filters,
        transform,
        cropRect,
        watermark
      );

      const mimeType = format;
      const extension = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const outputFilename = `${filename || 'dotori-image'}.${extension}`;
      const native = (window as any).dotoriNative;

      // 1. Always save directly without opening another file browser dialog when native host supports saveFileDirect
      if (native?.saveFileDirect) {
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const res = await native.saveFileDirect({
          directory: selectedFolder || '',
          fileName: outputFilename,
          data: dataUrl,
        });
        setIsExporting(false);
        if (res && res.success) {
          const fmt: ImageItem['format'] =
            extension === 'png' ? 'PNG' : extension === 'webp' ? 'WEBP' : 'JPEG';
          onExportSaved?.({
            filePath: res.filePath,
            directory: res.directory || selectedFolder || '',
            name: res.fileName || outputFilename,
            dataUrl,
            width: canvas.width,
            height: canvas.height,
            sizeBytes: Number(res.sizeBytes) || Math.round((dataUrl.length * 3) / 4),
            format: fmt,
          });
          onClose();
          return;
        }
      }

      // 2. Otherwise use native save prompt with initialDirectory
      if (native?.saveFilePrompt) {
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const filterLabel =
          extension === 'png'
            ? 'PNG Image (*.png)|*.png|All Files (*.*)|*.*'
            : extension === 'webp'
            ? 'WebP Image (*.webp)|*.webp|All Files (*.*)|*.*'
            : 'JPEG Image (*.jpg;*.jpeg)|*.jpg;*.jpeg|All Files (*.*)|*.*';
        const res = await native.saveFilePrompt({
          defaultName: outputFilename,
          initialDirectory: selectedFolder || undefined,
          filter: filterLabel,
          data: dataUrl,
        });
        setIsExporting(false);
        if (res && res.saved !== false && !res.cancelled) {
          onClose();
        }
        return;
      }

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setIsExporting(false);
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = outputFilename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setIsExporting(false);
          onClose();
        },
        mimeType,
        quality
      );
    } catch (e) {
      console.error('Export failed', e);
      setIsExporting(false);
    }
  };

  handleDownloadRef.current = handleDownload;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !isExporting) {
        const active = document.activeElement as HTMLElement | null;
        // If user is specifically focused on a button other than Save (e.g. Cancel or Folder Select), let that button handle Enter
        if (active && active.tagName === 'BUTTON' && active.getAttribute('data-action') !== 'save') {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        handleDownloadRef.current?.();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isExporting, onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl p-5 text-neutral-200">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-sm text-neutral-100">이미지 저장 및 내보내기</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 py-4 text-xs">
          {/* Save Destination Folder */}
          <div>
            <div className="flex items-center justify-between text-neutral-400 mb-1">
              <span className="font-medium">저장할 폴더</span>
              {savedFolder && (
                <button
                  type="button"
                  onClick={() => {
                    onSavedFolderChange?.('');
                    setSelectedFolder(currentFolderPath || currentImage?.folderPath || '');
                  }}
                  className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                >
                  현재 이미지 폴더로 초기화
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="flex-1 bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-neutral-200 truncate font-mono text-[11px]"
                title={selectedFolder || '지정 안 됨 (현재 보고 있는 폴더)'}
              >
                {selectedFolder ? (
                  <span>📁 {selectedFolder}</span>
                ) : (
                  <span className="text-neutral-500">현재 보고 있는 폴더 (또는 내 사진 폴더)에 바로 저장</span>
                )}
              </div>
              <button
                type="button"
                onClick={handleSelectFolder}
                className="px-2.5 py-2 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
                title="저장할 폴더 선택"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>폴더 선택</span>
              </button>
            </div>
          </div>

          {/* File Name */}
          <div>
            <label className="text-neutral-400 block mb-1 font-medium">저장할 파일명</label>
            <div className="flex items-center bg-neutral-800 border border-neutral-700 rounded overflow-hidden">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="flex-1 bg-transparent px-3 py-2 text-neutral-100 focus:outline-none"
              />
              <span className="px-3 text-neutral-500 font-mono">
                .{format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'}
              </span>
            </div>
          </div>

          {/* Format selection */}
          <div>
            <label className="text-neutral-400 block mb-1 font-medium">포맷 형식</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setFormat('image/jpeg')}
                className={`py-2 px-3 rounded border text-center font-medium cursor-pointer ${
                  format === 'image/jpeg'
                    ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                    : 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                }`}
              >
                JPEG (표준)
              </button>
              <button
                onClick={() => setFormat('image/png')}
                className={`py-2 px-3 rounded border text-center font-medium cursor-pointer ${
                  format === 'image/png'
                    ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                    : 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                }`}
              >
                PNG (무손실/투명)
              </button>
              <button
                onClick={() => setFormat('image/webp')}
                className={`py-2 px-3 rounded border text-center font-medium cursor-pointer ${
                  format === 'image/webp'
                    ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                    : 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                }`}
              >
                WebP (고압축)
              </button>
            </div>
          </div>

          {/* Quality Slider (for JPEG / WebP) */}
          {format !== 'image/png' && (
            <div>
              <div className="flex justify-between text-neutral-400 mb-1">
                <span className="font-medium">압축 품질 (Quality)</span>
                <span className="font-mono text-neutral-200">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="1.0"
                step="0.02"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>
          )}

          {/* Quick Notice */}
          <div className="p-3 bg-neutral-800/60 rounded border border-neutral-700/60 text-[11px] text-neutral-400 flex items-center gap-2">
            <FileImage className="w-4 h-4 text-blue-400 shrink-0" />
            <span>회전, 자르기, 필터 및 텍스트 서명이 모두 적용된 상태로 다운로드됩니다.</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium cursor-pointer"
          >
            취소
          </button>
          <button
            data-action="save"
            onClick={handleDownload}
            disabled={isExporting}
            className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center gap-1.5 shadow cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? '처리 중...' : '파일 저장'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

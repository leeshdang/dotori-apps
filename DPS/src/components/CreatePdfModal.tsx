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

import React, { useRef, useState } from 'react';
import { FilePlus2, X, FileText, Image as ImageIcon, Sparkles } from 'lucide-react';
import { AppTheme, CreatePdfConfig, PaperPattern, PaperSize } from '../types';
import { createBlankOrTemplatePdf } from '../utils/pdfEngine';
import { convertExternalFilesToPdf } from '../utils/formatConverters';

interface CreatePdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: AppTheme;
  onCreatedPdf: (bytes: Uint8Array, fileName: string) => Promise<void>;
}

export const CreatePdfModal: React.FC<CreatePdfModalProps> = ({
  isOpen,
  onClose,
  theme,
  onCreatedPdf,
}) => {
  const isLight = theme === 'fresh-white';
  const [mode, setMode] = useState<'blank' | 'files'>('blank');
  const [pageSize, setPageSize] = useState<PaperSize>('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pattern, setPattern] = useState<PaperPattern>('blank');
  const [pageCount, setPageCount] = useState(1);
  const [title, setTitle] = useState('새 PDF 문서');
  const [bodyText, setBodyText] = useState('');
  const [fontSize, setFontSize] = useState(12);
  const [isBusy, setIsBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleCreateBlank = async () => {
    try {
      setIsBusy(true);
      const cfg: CreatePdfConfig = {
        pageSize,
        orientation,
        pattern,
        pageCount: Math.max(1, Math.min(50, pageCount)),
        title: title.trim() || 'Dotori_New_Document',
        bodyText,
        fontSize,
      };
      const bytes = await createBlankOrTemplatePdf(cfg);
      const safeName = `${(title.trim() || '새문서').replace(/[\\/:*?"<>|]/g, '_')}.pdf`;
      await onCreatedPdf(bytes, safeName);
      onClose();
    } catch (err) {
      console.error(err);
      alert('새 PDF 생성 중 오류가 발생했습니다.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleFilesConvert = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files ? Array.from(e.target.files) : [];
    if (fileList.length === 0) return;
    try {
      setIsBusy(true);
      const bytes = await convertExternalFilesToPdf(fileList);
      const baseName = fileList[0].name.replace(/\.[^.]+$/, '') || 'converted';
      await onCreatedPdf(bytes, `${baseName}.pdf`);
      onClose();
    } catch (err) {
      console.error(err);
      alert('외부 파일을 PDF로 변환하는 중 오류가 발생했습니다.');
    } finally {
      setIsBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const cardSurface = isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#12131D] border-white/10 text-gray-100';
  const inputCls = isLight
    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
    : 'bg-black/30 border-white/15 text-white focus:border-pink-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl max-h-[90vh] overflow-y-auto ${cardSurface}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-pink-500/20 to-indigo-500/20 text-pink-500 border border-pink-500/30">
              <FilePlus2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">새 PDF 문서 생성</h2>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                빈 문서/템플릿, 한글 텍스트 입력 또는 이미지·오피스 파일에서 바로 PDF를 만듭니다.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg cursor-pointer ${isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-gray-400'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl mb-4 ${isLight ? 'bg-slate-100' : 'bg-black/30'}`}>
          <button
            type="button"
            onClick={() => setMode('blank')}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              mode === 'blank'
                ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow'
                : isLight ? 'text-slate-600' : 'text-gray-400'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>빈 문서 / 서식 / 텍스트 작성</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('files')}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              mode === 'files'
                ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow'
                : isLight ? 'text-slate-600' : 'text-gray-400'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>이미지 · 문서 파일 → PDF 변환 생성</span>
          </button>
        </div>

        {mode === 'blank' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-75">문서 제목 / 파일명</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-75">용지 규격</label>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value as PaperSize)}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
                  >
                    <option value="A4">A4 (210×297mm)</option>
                    <option value="A3">A3 (297×420mm)</option>
                    <option value="A5">A5 (148×210mm)</option>
                    <option value="B5">B5 (176×250mm)</option>
                    <option value="Letter">Letter</option>
                    <option value="Legal">Legal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-75">페이지 수</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={pageCount}
                    onChange={(e) => setPageCount(Number(e.target.value) || 1)}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-75">용지 방향</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['portrait', 'landscape'] as const).map((ori) => (
                    <button
                      key={ori}
                      type="button"
                      onClick={() => setOrientation(ori)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                        orientation === ori
                          ? 'border-pink-500 bg-pink-500/15 text-pink-500'
                          : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                      }`}
                    >
                      {ori === 'portrait' ? '세로 (Portrait)' : '가로 (Landscape)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 opacity-75">서식 배경</label>
                <div className="grid grid-cols-5 gap-1">
                  {(
                    [
                      ['blank', '백지'],
                      ['lined', '줄노트'],
                      ['grid', '모눈'],
                      ['dotted', '점선'],
                      ['manuscript', '원고지'],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPattern(id)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-bold border cursor-pointer ${
                        pattern === id
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400'
                          : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold opacity-75">초기 본문 텍스트 (선택 사항 · 한글/다국어 지원)</label>
                <span className="text-[11px] opacity-60">글자 크기: {fontSize}pt</span>
              </div>
              <textarea
                rows={5}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder="비워두면 깨끗한 빈 문서/노트로 생성되며, 글을 입력하면 자동 줄바꿈 및 페이지 나눔되어 PDF가 만들어집니다."
                className={`w-full px-3 py-2.5 rounded-xl text-xs border outline-none resize-y ${inputCls}`}
              />
              <input
                type="range"
                min={9}
                max={24}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full mt-1 accent-pink-500 cursor-pointer"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  isLight ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-white/10 text-gray-200 hover:bg-white/15'
                }`}
              >
                취소
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={handleCreateBlank}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-lg shadow-pink-500/20 hover:opacity-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isBusy ? '생성 중...' : '새 PDF 생성 및 열기'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp,.gif,.svg,.txt,.md,.html,.htm,.rtf,.csv,.xlsx,.xls,.docx,.hwpx"
              onChange={handleFilesConvert}
              className="hidden"
            />
            <div
              onClick={() => !isBusy && fileInputRef.current?.click()}
              className={`p-10 rounded-2xl border-2 border-dashed text-center cursor-pointer transition ${
                isLight
                  ? 'border-slate-300 bg-slate-50 hover:border-indigo-500 hover:bg-indigo-50/40'
                  : 'border-white/20 bg-white/5 hover:border-pink-500 hover:bg-white/10'
              }`}
            >
              <ImageIcon className="w-10 h-10 mx-auto mb-3 text-pink-500" />
              <div className="text-sm font-bold mb-1">
                {isBusy ? 'PDF 변환 생성 중...' : '이미지 또는 문서 파일을 선택하세요 (다중 선택 가능)'}
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                지원 포맷: PNG, JPG, BMP, GIF, WebP, SVG, TXT, MD, HTML, RTF, CSV, XLSX, DOCX, HWPX
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

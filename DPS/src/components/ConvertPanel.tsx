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
import {
  FileImage,
  FileText,
  Download,
  FileSpreadsheet,
  Presentation,
  BookOpen,
  Globe,
  ShieldCheck,
  Upload,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { LoadedFile, Language, AppTheme } from '../types';
import { downloadFile } from '../utils/pdfEngine';
import {
  convertExternalFilesToPdf,
  exportPdfToFormat,
  ExportFormatId,
} from '../utils/formatConverters';

interface ConvertPanelProps {
  files: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  setStatus: (status: 'ready' | 'busy' | 'done' | 'failed') => void;
  onImportConvertedPdf: (bytes: Uint8Array, fileName: string) => Promise<void>;
}

const DOC_FORMATS: Array<{ id: ExportFormatId; label: string; ext: string; desc: string; icon: any; color: string }> = [
  { id: 'hwpx', label: '한글 문서', ext: '.hwpx', desc: '한컴오피스 OWPML 표준', icon: FileText, color: 'text-sky-400' },
  { id: 'docx', label: 'MS Word', ext: '.docx', desc: '텍스트 + 레이아웃 변환', icon: FileText, color: 'text-blue-500' },
  { id: 'xlsx', label: 'MS Excel', ext: '.xlsx', desc: '페이지별 시트 표 추출', icon: FileSpreadsheet, color: 'text-emerald-500' },
  { id: 'pptx', label: 'PowerPoint', ext: '.pptx', desc: '페이지별 고화질 슬라이드', icon: Presentation, color: 'text-orange-500' },
  { id: 'pdfa', label: 'PDF/A 표준', ext: '.pdf', desc: '장기 보존 아카이브 규격', icon: ShieldCheck, color: 'text-pink-500' },
  { id: 'epub', label: 'EPUB 전자책', ext: '.epub', desc: '이북 리더 호환 패키지', icon: BookOpen, color: 'text-violet-400' },
  { id: 'html', label: 'HTML 웹문서', ext: '.html', desc: '단일 웹페이지 내보내기', icon: Globe, color: 'text-cyan-400' },
  { id: 'rtf', label: 'RTF 서식문서', ext: '.rtf', desc: '한글·워드 겸용 호환', icon: FileText, color: 'text-indigo-400' },
  { id: 'txt', label: 'TXT 일반텍스트', ext: '.txt', desc: '순수 UTF-8 텍스트 추출', icon: FileText, color: 'text-slate-400' },
  { id: 'md', label: 'Markdown', ext: '.md', desc: '마크다운 문서 변환', icon: FileText, color: 'text-amber-400' },
  { id: 'csv', label: 'CSV 데이터', ext: '.csv', desc: '행/열 쉼표 구분 추출', icon: FileSpreadsheet, color: 'text-teal-400' },
];

const IMG_FORMATS: Array<{ id: ExportFormatId; label: string; ext: string; desc: string }> = [
  { id: 'png', label: 'PNG', ext: '.png', desc: '무손실 고화질' },
  { id: 'jpeg', label: 'JPG', ext: '.jpg', desc: '경량 표준 이미지' },
  { id: 'webp', label: 'WebP', ext: '.webp', desc: '차세대 고압축' },
  { id: 'bmp', label: 'BMP', ext: '.bmp', desc: '비압축 비트맵' },
  { id: 'gif', label: 'GIF', ext: '.gif', desc: '256색 인덱스' },
  { id: 'tiff', label: 'TIFF', ext: '.tiff', desc: '인쇄/팩스 표준' },
];

export const ConvertPanel: React.FC<ConvertPanelProps> = ({
  files,
  theme,
  setStatus,
  onImportConvertedPdf,
}) => {
  const isLight = theme === 'fresh-white';
  const [direction, setDirection] = useState<'from-pdf' | 'to-pdf'>('from-pdf');
  const [selectedFileId, setSelectedFileId] = useState<string>(files[0]?.id || '');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormatId>('docx');
  const [dpiScale, setDpiScale] = useState<number>(2.0); // 1.0=72dpi, 2.0=150dpi, 3.0=300dpi
  const [includeImagesInDocx, setIncludeImagesInDocx] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const importInputRef = useRef<HTMLInputElement>(null);
  const activeFile = files.find((f) => f.id === selectedFileId) || files[0];

  const cardCls = isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#12131D]/90 border-white/10 text-gray-200';
  const inputCls = isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white';

  const handleExport = async () => {
    if (!activeFile) return;
    try {
      setIsExporting(true);
      setStatus('busy');
      const result = await exportPdfToFormat(activeFile.data, selectedFormat, activeFile.name, {
        scale: dpiScale,
        includePageImagesInDoc: includeImagesInDocx,
        password: activeFile.password,
      });
      downloadFile(result.blob, result.fileName, result.mime);
      confetti({ particleCount: 70, spread: 60 });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
      alert('포맷 변환 중 오류가 발생했습니다.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExternalToPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files ? Array.from(e.target.files) : [];
    if (fileList.length === 0) return;
    try {
      setIsExporting(true);
      setStatus('busy');
      const pdfBytes = await convertExternalFilesToPdf(fileList);
      const outName = `${fileList[0].name.replace(/\.[^.]+$/, '')}_converted.pdf`;
      downloadFile(pdfBytes, outName);
      await onImportConvertedPdf(pdfBytes, outName);
      confetti({ particleCount: 70, spread: 60 });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
      alert('PDF 변환 생성 중 오류가 발생했습니다.');
    } finally {
      setIsExporting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full gap-4 max-w-5xl mx-auto w-full overflow-y-auto pr-1 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <FileImage className="w-5 h-5 text-pink-500" />
            <span>다양한 포맷 변환 (18+ 포맷 100% 오프라인 변환)</span>
          </h2>
          <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
            HWPX · Word · Excel · PPT · PNG/JPG/WebP/BMP/GIF/TIFF · EPUB · HTML · RTF · TXT · PDF/A 완벽 지원
          </p>
        </div>

        <div className={`grid grid-cols-2 p-1 rounded-xl ${isLight ? 'bg-slate-200' : 'bg-black/30'}`}>
          <button
            onClick={() => setDirection('from-pdf')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
              direction === 'from-pdf' ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white' : 'opacity-70'
            }`}
          >
            PDF → 다른 포맷 내보내기
          </button>
          <button
            onClick={() => setDirection('to-pdf')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
              direction === 'to-pdf' ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white' : 'opacity-70'
            }`}
          >
            타 포맷 → PDF 변환 생성
          </button>
        </div>
      </div>

      {direction === 'to-pdf' ? (
        <div className={`p-8 rounded-3xl border text-center space-y-4 ${cardCls}`}>
          <input
            ref={importInputRef}
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,.webp,.bmp,.gif,.svg,.txt,.md,.html,.htm,.rtf,.csv,.xlsx,.xls,.docx,.hwpx,.pdf"
            onChange={handleExternalToPdf}
            className="hidden"
          />
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-pink-500/20 to-indigo-500/20 flex items-center justify-center text-pink-500">
            <Upload className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold">문서 · 이미지 파일을 PDF로 변환 및 자동 열기</h3>
            <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              여러 파일을 선택하면 하나의 PDF로 묶여 저장되며 현재 스튜디오에도 즉시 열립니다.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-1.5 max-w-xl mx-auto">
            {['JPG', 'PNG', 'BMP', 'GIF', 'WebP', 'SVG', 'HWPX', 'DOCX', 'XLSX', 'CSV', 'HTML', 'RTF', 'TXT', 'MD'].map((fmt) => (
              <span key={fmt} className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-300'}`}>
                {fmt}
              </span>
            ))}
          </div>
          <button
            disabled={isExporting}
            onClick={() => importInputRef.current?.click()}
            className="px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-lg cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isExporting ? '변환 중...' : '변환할 파일 선택하기'}</span>
          </button>
        </div>
      ) : files.length === 0 ? (
        <div className={`p-8 rounded-3xl border text-center text-sm ${cardCls}`}>
          먼저 PDF 문서를 열어주세요. (상단 &ldquo;타 포맷 → PDF 변환 생성&rdquo; 탭은 문서 없이도 바로 사용할 수 있습니다)
        </div>
      ) : (
        <div className="space-y-4">
          {/* Source Selector + Options */}
          <div className={`p-4 rounded-2xl border grid grid-cols-1 md:grid-cols-3 gap-3 items-end ${cardCls}`}>
            <div>
              <label className="block text-xs font-semibold mb-1 opacity-70">변환 대상 문서</label>
              <select
                value={activeFile?.id || ''}
                onChange={(e) => setSelectedFileId(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
              >
                {files.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.pageCount} 페이지)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 opacity-70">렌더링 해상도 (이미지/PPT/DOCX)</label>
              <select
                value={dpiScale}
                onChange={(e) => setDpiScale(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
              >
                <option value={1.2}>웹/경량 (100 DPI)</option>
                <option value={2.0}>표준 고화질 (150~200 DPI)</option>
                <option value={3.0}>인쇄용 초고화질 (300 DPI)</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeImagesInDocx}
                onChange={(e) => setIncludeImagesInDocx(e.target.checked)}
                className="accent-pink-500 w-4 h-4"
              />
              <span>Word(DOCX) 변환 시 페이지 레이아웃 이미지 포함</span>
            </label>
          </div>

          {/* Document Formats Grid */}
          <div className={`p-4 rounded-2xl border space-y-2.5 ${cardCls}`}>
            <div className="text-xs font-bold opacity-75">문서 · 오피스 · 아카이브 포맷 (11종)</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {DOC_FORMATS.map((fmt) => {
                const Icon = fmt.icon;
                const active = selectedFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setSelectedFormat(fmt.id)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'border-pink-500 ring-2 ring-pink-500/30 bg-pink-500/10'
                        : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        <Icon className={`w-3.5 h-3.5 ${fmt.color}`} />
                        {fmt.label}
                      </span>
                      <span className="font-mono text-[10px] opacity-65">{fmt.ext}</span>
                    </div>
                    <div className="text-[10px] opacity-65 truncate">{fmt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Image Formats Grid */}
          <div className={`p-4 rounded-2xl border space-y-2.5 ${cardCls}`}>
            <div className="text-xs font-bold opacity-75">이미지 포맷 (6종 · 다중 페이지는 ZIP 자동 압축)</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {IMG_FORMATS.map((fmt) => {
                const active = selectedFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setSelectedFormat(fmt.id)}
                    className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                      active
                        ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-indigo-500/10'
                        : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <div className="text-xs font-bold">{fmt.label}</div>
                    <div className="text-[10px] opacity-65">{fmt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            disabled={isExporting || !activeFile}
            onClick={handleExport}
            className="w-full py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-indigo-500 to-sky-500 shadow-xl shadow-pink-500/20 hover:opacity-95 disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>
              {isExporting
                ? '포맷 변환 중...'
                : `${selectedFormat.toUpperCase()} 포맷으로 변환 및 저장`}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

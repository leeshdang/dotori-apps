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

import React, { useState } from 'react';
import { ScanText, Play, Copy, Check, Download, FileSearch, Languages } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppTheme, Language, LoadedFile, OcrPageResult, PDFPageInfo } from '../types';
import { runPdfOcr } from '../utils/ocrEngine';
import { downloadFile, embedOcrTextLayerToPdf, exportModifiedPagesPdf } from '../utils/pdfEngine';
import { createPdfFromTextLines } from '../utils/pdfEngine';
import { Document as DocxDocument, Packer, Paragraph, TextRun } from 'docx';

interface OcrPanelProps {
  pages: PDFPageInfo[];
  loadedFiles: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  setStatus: (status: 'ready' | 'busy' | 'done' | 'failed') => void;
}

export const OcrPanel: React.FC<OcrPanelProps> = ({
  pages,
  loadedFiles,
  theme,
  setStatus,
}) => {
  const isLight = theme === 'fresh-white';
  const [ocrLang, setOcrLang] = useState('kor+eng');
  const [scope, setScope] = useState<'current' | 'all' | 'selected'>('current');
  const [targetPageIdx, setTargetPageIdx] = useState(0);
  const [buildSearchable, setBuildSearchable] = useState(true);

  const [isRunning, setIsRunning] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [progressPct, setProgressPct] = useState(0);

  const [results, setResults] = useState<OcrPageResult[]>([]);
  const [editedText, setEditedText] = useState('');
  const [searchablePdfBytes, setSearchablePdfBytes] = useState<Uint8Array | null>(null);
  const [copied, setCopied] = useState(false);

  const cardCls = isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#12131D]/90 border-white/10 text-gray-200';
  const inputCls = isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white';

  const handleRunOcr = async () => {
    if (pages.length === 0) return;
    try {
      setIsRunning(true);
      setStatus('busy');
      setResults([]);
      setSearchablePdfBytes(null);

      const filesMap = new Map<string, LoadedFile>();
      loadedFiles.forEach((f) => filesMap.set(f.id, f));
      const unifiedBytes = await exportModifiedPagesPdf(pages, filesMap);

      let indices: number[] = [targetPageIdx];
      if (scope === 'all') {
        indices = pages.map((_, idx) => idx);
      } else if (scope === 'selected') {
        const sel = pages.map((p, idx) => (p.selected ? idx : -1)).filter((i) => i >= 0);
        indices = sel.length > 0 ? sel : [targetPageIdx];
      }

      const out = await runPdfOcr(unifiedBytes, indices, ocrLang, {
        buildSearchablePdf: buildSearchable,
        onProgress: (info) => {
          setProgressMsg(info.status);
          setProgressPct(info.progress);
        },
      });

      setResults(out.results);
      setEditedText(
        out.results
          .map((r) => `--- ${r.pageIndex + 1} 페이지 (신뢰도 ${r.confidence}%) ---\n${r.text}`)
          .join('\n\n')
      );

      if (out.searchablePdfBytes) {
        setSearchablePdfBytes(out.searchablePdfBytes);
      } else if (buildSearchable) {
        const layered = await embedOcrTextLayerToPdf(unifiedBytes, out.results);
        setSearchablePdfBytes(layered);
      }

      confetti({ particleCount: 70, spread: 60 });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
      alert('OCR 문자인식 처리 중 오류가 발생했습니다.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyText = async () => {
    if (!editedText.trim()) return;
    await navigator.clipboard.writeText(editedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadTxt = () => {
    if (!editedText.trim()) return;
    const base = loadedFiles[0]?.name.replace(/\.pdf$/i, '') || 'ocr_result';
    downloadFile('\uFEFF' + editedText, `${base}_ocr.txt`, 'text/plain;charset=utf-8');
  };

  const handleDownloadDocx = async () => {
    if (!editedText.trim()) return;
    const base = loadedFiles[0]?.name.replace(/\.pdf$/i, '') || 'ocr_result';
    const doc = new DocxDocument({
      sections: [
        {
          children: editedText.split('\n').map(
            (line) => new Paragraph({ children: [new TextRun({ text: line, size: 22 })] })
          ),
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    downloadFile(blob, `${base}_ocr.docx`, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  };

  const handleDownloadEditablePdf = async () => {
    if (!editedText.trim()) return;
    const base = loadedFiles[0]?.name.replace(/\.pdf$/i, '') || 'ocr_result';
    const bytes = await createPdfFromTextLines(`${base} (OCR)`, editedText);
    downloadFile(bytes, `${base}_ocr_text.pdf`);
  };

  const handleDownloadSearchablePdf = () => {
    if (!searchablePdfBytes) return;
    const base = loadedFiles[0]?.name.replace(/\.pdf$/i, '') || 'ocr_searchable';
    downloadFile(searchablePdfBytes, `${base}_searchable_ocr.pdf`);
  };

  return (
    <div className="flex flex-col h-full gap-4 max-w-6xl mx-auto w-full overflow-hidden">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <ScanText className="w-5 h-5 text-pink-500" />
            <span>문자인식 (OCR) · 스캔 PDF 텍스트 변환 & 검색 가능한 PDF 생성</span>
          </h2>
          <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
            스캔된 이미지 문서의 글자를 인식해 편집 가능한 텍스트(TXT/Word) 및 검색·복사가 가능한 PDF로 변환합니다.
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden">
        {/* Left Controls */}
        <div className={`p-4 rounded-2xl border flex flex-col gap-3.5 overflow-y-auto ${cardCls}`}>
          <div>
            <label className="text-xs font-bold opacity-75 flex items-center gap-1.5 mb-1.5">
              <Languages className="w-3.5 h-3.5 text-indigo-400" />
              <span>인식 언어 선택</span>
            </label>
            <select
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
            >
              <option value="kor+eng">한국어 + 영어 (권장)</option>
              <option value="kor">한국어 (Korean)</option>
              <option value="eng">영어 (English)</option>
              <option value="jpn">일본어 (Japanese)</option>
              <option value="chi_sim">중국어 간체 (Chinese)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold opacity-75 block mb-1.5">대상 페이지 범위</label>
            <div className="space-y-1.5 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={scope === 'current'} onChange={() => setScope('current')} className="accent-pink-500" />
                <span>특정 페이지 1장</span>
              </label>
              {scope === 'current' && (
                <select
                  value={targetPageIdx}
                  onChange={(e) => setTargetPageIdx(Number(e.target.value))}
                  className={`w-full px-3 py-1.5 rounded-xl text-xs border ${inputCls}`}
                >
                  {pages.map((p, idx) => (
                    <option key={p.id} value={idx}>
                      {idx + 1} 페이지 ({p.fileName})
                    </option>
                  ))}
                </select>
              )}
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={scope === 'selected'} onChange={() => setScope('selected')} className="accent-pink-500" />
                <span>선택한 페이지 ({pages.filter((p) => p.selected).length}장)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={scope === 'all'} onChange={() => setScope('all')} className="accent-pink-500" />
                <span>전체 페이지 ({pages.length}장)</span>
              </label>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
            <input
              type="checkbox"
              checked={buildSearchable}
              onChange={(e) => setBuildSearchable(e.target.checked)}
              className="accent-indigo-500 w-4 h-4"
            />
            <span>검색 가능한 PDF (텍스트 레이어) 동시 생성</span>
          </label>

          <p className={`text-[11px] leading-relaxed p-2.5 rounded-xl border ${
            isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-gray-400'
          }`}>
            최초 OCR 실행 시 선택한 공개 Tesseract 언어 모델(.traineddata)을 한 번 내려받아 브라우저 로컬 캐시에 저장하며, 문서 파일 자체는 외부 서버로 전송되지 않습니다.
          </p>

          {isRunning && (
            <div className="p-3 rounded-xl bg-pink-500/10 border border-pink-500/25 space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold text-pink-500">
                <span>{progressMsg || 'OCR 진행 중...'}</span>
                <span>{progressPct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/20 overflow-hidden">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-gradient-to-r from-pink-500 to-indigo-500 transition-all"
                />
              </div>
            </div>
          )}

          <button
            disabled={isRunning || pages.length === 0}
            onClick={handleRunOcr}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow-lg hover:opacity-95 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 mt-auto"
          >
            <Play className="w-4 h-4" />
            <span>{isRunning ? '문자인식 진행 중...' : 'OCR 문자인식 실행'}</span>
          </button>
        </div>

        {/* Right Result & Export Area */}
        <div className={`md:col-span-2 p-4 rounded-2xl border flex flex-col gap-3 overflow-hidden ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold">
              인식된 텍스트 결과 {results.length > 0 && `(${results.length}페이지 완료)`}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                disabled={!editedText.trim()}
                onClick={handleCopyText}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 disabled:opacity-40 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '복사됨' : '복사'}</span>
              </button>
              <button
                disabled={!editedText.trim()}
                onClick={handleDownloadTxt}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30 disabled:opacity-40 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>TXT 저장</span>
              </button>
              <button
                disabled={!editedText.trim()}
                onClick={handleDownloadDocx}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30 disabled:opacity-40 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Word 저장</span>
              </button>
              <button
                disabled={!editedText.trim()}
                onClick={handleDownloadEditablePdf}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-violet-500/15 text-violet-400 border border-violet-500/30 disabled:opacity-40 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>텍스트 PDF 저장</span>
              </button>
              {searchablePdfBytes && (
                <button
                  onClick={handleDownloadSearchablePdf}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 cursor-pointer"
                >
                  <FileSearch className="w-3.5 h-3.5" />
                  <span>검색 가능한 PDF 저장</span>
                </button>
              )}
            </div>
          </div>

          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            placeholder="왼쪽에서 언어와 범위를 선택한 후 [OCR 문자인식 실행] 버튼을 누르면 스캔 이미지 속 글자가 이곳에 추출되어 자유롭게 편집·저장할 수 있습니다."
            className={`flex-1 w-full p-3.5 rounded-xl text-xs leading-relaxed border outline-none resize-none font-sans ${inputCls}`}
          />
        </div>
      </div>
    </div>
  );
};

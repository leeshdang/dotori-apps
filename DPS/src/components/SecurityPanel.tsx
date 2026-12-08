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

import React, { useEffect, useRef, useState } from 'react';
import {
  Lock,
  Unlock,
  EyeOff,
  FileCog,
  Zap,
  ShieldCheck,
  Trash2,
  Download,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppTheme, Language, LoadedFile, PDFPageInfo, PdfMetadataInfo, RedactionBox } from '../types';
import {
  applyPermanentRedactions,
  compressPdf,
  downloadFile,
  exportModifiedPagesPdf,
  formatBytes,
  protectPdfWithPassword,
  readPdfMetadata,
  renderHighResPageDataUrl,
  unlockPdfWithPassword,
  updatePdfMetadata,
} from '../utils/pdfEngine';

interface SecurityPanelProps {
  pages: PDFPageInfo[];
  loadedFiles: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  setStatus: (status: 'ready' | 'busy' | 'done' | 'failed') => void;
  onApplyPdfUpdate: (newBytes: Uint8Array) => Promise<void>;
}

export const SecurityPanel: React.FC<SecurityPanelProps> = ({
  pages,
  loadedFiles,
  theme,
  setStatus,
  onApplyPdfUpdate,
}) => {
  const isLight = theme === 'fresh-white';
  const [subTab, setSubTab] = useState<'password' | 'redact' | 'metadata' | 'compress'>('password');

  // 1. Password & Permissions
  const [userPassword, setUserPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [allowFillingForms, setAllowFillingForms] = useState(true);
  const [unlockPw, setUnlockPw] = useState('');

  // 2. Permanent Redaction
  const [redactPageIdx, setRedactPageIdx] = useState(0);
  const [redactions, setRedactions] = useState<RedactionBox[]>([]);
  const [redactColor, setRedactColor] = useState('#000000');
  const [redactLabel, setRedactLabel] = useState('REDACTED');
  const [hiResUrl, setHiResUrl] = useState('');
  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const [draftBox, setDraftBox] = useState<{ startX: number; startY: number; cur: RedactionBox } | null>(null);

  // 3. Metadata
  const [meta, setMeta] = useState<PdfMetadataInfo>({
    title: '',
    author: '',
    subject: '',
    keywords: '',
    creator: '',
    producer: '',
  });

  // 4. Compression
  const [compressLevel, setCompressLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [compressStats, setCompressStats] = useState<{ before: number; after: number } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const activeFile = loadedFiles[0];
  const activeRedactPage = pages[redactPageIdx] || pages[0];

  useEffect(() => {
    if (!activeFile) return;
    readPdfMetadata(activeFile.data).then(setMeta).catch(() => {});
  }, [activeFile]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!activeRedactPage || subTab !== 'redact') return;
      const f = loadedFiles.find((lf) => lf.id === activeRedactPage.fileId);
      if (!f) return;
      try {
        const res = await renderHighResPageDataUrl(f.data, activeRedactPage.originalPageIndex + 1, 1.8, f.password);
        if (!cancelled) setHiResUrl(res.dataUrl);
      } catch {
        if (!cancelled) setHiResUrl(activeRedactPage.thumbnailUrl);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeRedactPage, loadedFiles, subTab]);

  const cardCls = isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#12131D]/90 border-white/10 text-gray-200';
  const inputCls = isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white';

  const getUnifiedBytes = async (): Promise<Uint8Array> => {
    const fMap = new Map<string, LoadedFile>();
    loadedFiles.forEach((f) => fMap.set(f.id, f));
    return exportModifiedPagesPdf(pages, fMap);
  };

  const handleProtectPdf = async () => {
    if (!activeFile) return;
    if (!userPassword && !ownerPassword) {
      alert('열기 암호 또는 권한 암호를 1개 이상 입력해 주세요.');
      return;
    }
    try {
      setIsBusy(true);
      setStatus('busy');
      const unified = await getUnifiedBytes();
      const encrypted = await protectPdfWithPassword(unified, {
        userPassword,
        ownerPassword: ownerPassword || userPassword,
        allowPrinting,
        allowCopying,
        allowModifying,
        allowFillingForms,
      });
      downloadFile(encrypted, `${activeFile.name.replace(/\.pdf$/i, '')}_protected.pdf`);
      confetti({ particleCount: 70, spread: 60 });
      setStatus('done');
    } catch (err: any) {
      console.error(err);
      setStatus('failed');
      alert(`암호화 오류: ${err?.message || '이미 암호화된 문서이거나 영문/숫자 외 특수비밀번호 제한이 있습니다.'}`);
    } finally {
      setIsBusy(false);
    }
  };

  const handleUnlockPdf = async () => {
    if (!activeFile) return;
    try {
      setIsBusy(true);
      setStatus('busy');
      const unlocked = await unlockPdfWithPassword(activeFile.data, unlockPw || activeFile.password || '');
      downloadFile(unlocked, `${activeFile.name.replace(/\.pdf$/i, '')}_unlocked.pdf`);
      await onApplyPdfUpdate(unlocked);
      confetti({ particleCount: 60, spread: 50 });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
      alert('비밀번호가 일치하지 않거나 암호 해제에 실패했습니다.');
    } finally {
      setIsBusy(false);
    }
  };

  const toPct = (clientX: number, clientY: number) => {
    const r = canvasBoxRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100)),
    };
  };

  const handleApplyRedactions = async () => {
    if (redactions.length === 0) return;
    try {
      setIsBusy(true);
      setStatus('busy');
      const unified = await getUnifiedBytes();
      const redactedBytes = await applyPermanentRedactions(unified, redactions);
      downloadFile(redactedBytes, `${(activeFile?.name || 'doc').replace(/\.pdf$/i, '')}_redacted.pdf`);
      await onApplyPdfUpdate(redactedBytes);
      setRedactions([]);
      confetti({ particleCount: 70, spread: 60 });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
      alert('민감정보 교정 적용 중 오류가 발생했습니다.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveMetadata = async (wipeAll: boolean) => {
    if (!activeFile) return;
    try {
      setIsBusy(true);
      setStatus('busy');
      const cleanMeta: PdfMetadataInfo = wipeAll
        ? { title: '', author: '', subject: '', keywords: '', creator: '', producer: '' }
        : meta;
      const unified = await getUnifiedBytes();
      const updated = await updatePdfMetadata(unified, cleanMeta);
      setMeta(cleanMeta);
      downloadFile(updated, `${activeFile.name.replace(/\.pdf$/i, '')}_${wipeAll ? 'clean' : 'meta'}.pdf`);
      await onApplyPdfUpdate(updated);
      confetti({ particleCount: 60, spread: 50 });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCompress = async () => {
    if (!activeFile) return;
    try {
      setIsBusy(true);
      setStatus('busy');
      const unified = await getUnifiedBytes();
      const compressed = await compressPdf(unified, compressLevel);
      setCompressStats({ before: unified.length, after: compressed.length });
      downloadFile(compressed, `compressed_${activeFile.name}`);
      confetti({ particleCount: 70, spread: 60 });
      setStatus('done');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-3 max-w-6xl mx-auto w-full overflow-hidden">
      {/* Top Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              ['password', Lock, '암호 · 권한 잠금 / 해제'],
              ['redact', EyeOff, '민감정보 영구 가리기 (교정)'],
              ['metadata', FileCog, '문서 속성 · 개인정보 삭제'],
              ['compress', Zap, '초경량 용량 최적화 압축'],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              onClick={() => setSubTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                subTab === id
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow'
                  : isLight ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' : 'bg-[#12131D] border border-white/10 text-gray-300 hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SubTab 1: Password Encryption & Unlock */}
      {subTab === 'password' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pb-6">
          <div className={`p-5 rounded-2xl border space-y-4 ${cardCls}`}>
            <div className="flex items-center gap-2 font-bold text-sm">
              <Lock className="w-4 h-4 text-pink-500" />
              <span>PDF 암호 및 권한 보호 (RC4 128-bit 표준 암호화)</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold opacity-75 block mb-1">문서 열기 암호 (User Password · 선택)</label>
                <input
                  type="password"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  placeholder="입력 시 문서를 열 때 암호를 요구합니다"
                  className={`w-full px-3 py-2 rounded-xl border outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className="font-semibold opacity-75 block mb-1">권한 제어 암호 (Owner Password)</label>
                <input
                  type="password"
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="인쇄/복사/편집 제한 해제에 필요한 마스터 암호"
                  className={`w-full px-3 py-2 rounded-xl border outline-none ${inputCls}`}
                />
              </div>

              <div className="p-3 rounded-xl border border-white/10 bg-black/10 space-y-2">
                <div className="font-bold opacity-80">문서 보안 권한 허용 범위</div>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>문서 인쇄 허용 (Printing)</span>
                  <input type="checkbox" checked={allowPrinting} onChange={(e) => setAllowPrinting(e.target.checked)} className="accent-pink-500 w-4 h-4" />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>텍스트 및 이미지 복사 허용 (Copying)</span>
                  <input type="checkbox" checked={allowCopying} onChange={(e) => setAllowCopying(e.target.checked)} className="accent-pink-500 w-4 h-4" />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>문서 편집 및 페이지 변경 허용 (Modifying)</span>
                  <input type="checkbox" checked={allowModifying} onChange={(e) => setAllowModifying(e.target.checked)} className="accent-pink-500 w-4 h-4" />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>양식 작성 및 전자 서명 허용 (Form Filling)</span>
                  <input type="checkbox" checked={allowFillingForms} onChange={(e) => setAllowFillingForms(e.target.checked)} className="accent-pink-500 w-4 h-4" />
                </label>
              </div>
              <div className="p-3 rounded-xl border border-amber-500/25 bg-amber-500/10 text-[11px] leading-relaxed">
                <span className="font-bold text-amber-500 block mb-0.5">암호화 규격 안내 (RC4 128-bit 호환)</span>
                <span className="opacity-85">
                  현재 표준 호환 RC4 128-bit 방식(PDFDocEncoding)을 사용하므로 영문·숫자·기호 비밀번호를 권장합니다(한글·이모지 미지원, 고기밀 문서용 AES-256과 차이 있음). 인쇄/복사/편집 권한 제한 플래그는 표준 PDF 뷰어의 정책 준수에 의존합니다.
                </span>
              </div>
            </div>

            <button
              disabled={isBusy || !activeFile}
              onClick={handleProtectPdf}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>암호화된 보안 PDF 생성 및 저장</span>
            </button>
          </div>

          <div className={`p-5 rounded-2xl border space-y-4 flex flex-col justify-between ${cardCls}`}>
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Unlock className="w-4 h-4 text-emerald-500" />
                <span>PDF 암호 해제 (Decrypt)</span>
              </div>
              <p className="text-xs opacity-75 leading-relaxed">
                암호가 설정된 PDF의 비밀번호를 입력해 암호와 편집/인쇄 제한이 제거된 자유 문서로 저장합니다.
              </p>
              <div>
                <label className="text-xs font-semibold opacity-75 block mb-1">현재 문서 비밀번호 입력</label>
                <input
                  type="password"
                  value={unlockPw}
                  onChange={(e) => setUnlockPw(e.target.value)}
                  placeholder="문서 열기 암호를 입력하세요"
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                />
              </div>
            </div>

            <button
              disabled={isBusy || !activeFile}
              onClick={handleUnlockPdf}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>암호 해제된 PDF 저장</span>
            </button>
          </div>
        </div>
      )}

      {/* SubTab 2: Permanent Redaction */}
      {subTab === 'redact' && (
        <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3 overflow-hidden">
          <div className={`w-full md:w-72 p-4 rounded-2xl border space-y-3 shrink-0 overflow-y-auto ${cardCls}`}>
            <div className="text-xs font-bold flex items-center gap-1.5">
              <EyeOff className="w-4 h-4 text-rose-500" />
              <span>민감정보 영구 가리기 (교정)</span>
            </div>
            <p className="text-[11px] opacity-75 leading-relaxed">
              주민등록번호, 계좌번호, 성명 위를 드래그해 가리세요. 적용 시 원본 텍스트가 영구 소멸되어 복사·추출이 원천 차단됩니다.
            </p>
            <div>
              <label className="text-[11px] font-semibold opacity-70 block mb-1">대상 페이지</label>
              <select
                value={redactPageIdx}
                onChange={(e) => setRedactPageIdx(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-xl text-xs border ${inputCls}`}
              >
                {pages.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {idx + 1} 페이지
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] opacity-70 block mb-1">가림 색상</label>
                <input type="color" value={redactColor} onChange={(e) => setRedactColor(e.target.value)} className="w-full h-8 rounded" />
              </div>
              <div>
                <label className="text-[10px] opacity-70 block mb-1">표시 문구</label>
                <input value={redactLabel} onChange={(e) => setRedactLabel(e.target.value)} className={`w-full px-2 py-1.5 rounded border text-xs ${inputCls}`} />
              </div>
            </div>

            <div className="space-y-1 max-h-40 overflow-y-auto text-xs">
              {redactions.map((r, i) => (
                <div key={r.id} className="flex items-center justify-between p-2 rounded-lg bg-black/10 border border-white/10">
                  <span>#{i + 1} ({r.pageIndex + 1}p)</span>
                  <button onClick={() => setRedactions((prev) => prev.filter((x) => x.id !== r.id))} className="text-rose-400 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              disabled={isBusy || redactions.length === 0}
              onClick={handleApplyRedactions}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-500 to-pink-600 shadow disabled:opacity-40 cursor-pointer"
            >
              {isBusy ? '영구 가리기 적용 중...' : `영구 가리기 (${redactions.length}건) 적용 및 저장`}
            </button>
          </div>

          <div className={`flex-1 rounded-2xl border overflow-auto p-6 flex items-start justify-center ${isLight ? 'bg-slate-200/70 border-slate-200' : 'bg-[#07070B] border-white/10'}`}>
            {activeRedactPage && (
              <div
                ref={canvasBoxRef}
                onMouseDown={(e) => {
                  const pt = toPct(e.clientX, e.clientY);
                  const box: RedactionBox = {
                    id: 'red_' + Date.now(),
                    pageIndex: redactPageIdx,
                    x: pt.x,
                    y: pt.y,
                    width: 1,
                    height: 1,
                    color: redactColor,
                    label: redactLabel,
                  };
                  setDraftBox({ startX: pt.x, startY: pt.y, cur: box });
                }}
                onMouseMove={(e) => {
                  if (!draftBox) return;
                  const pt = toPct(e.clientX, e.clientY);
                  setDraftBox({
                    ...draftBox,
                    cur: {
                      ...draftBox.cur,
                      x: Math.min(draftBox.startX, pt.x),
                      y: Math.min(draftBox.startY, pt.y),
                      width: Math.max(2, Math.abs(pt.x - draftBox.startX)),
                      height: Math.max(2, Math.abs(pt.y - draftBox.startY)),
                    },
                  });
                }}
                onMouseUp={() => {
                  if (!draftBox) return;
                  setRedactions((prev) => [...prev, draftBox.cur]);
                  setDraftBox(null);
                }}
                style={{ width: '620px' }}
                className="relative shadow-2xl rounded bg-white cursor-crosshair select-none shrink-0"
              >
                <img src={hiResUrl || activeRedactPage.thumbnailUrl} alt="Redact Preview" className="w-full h-auto block pointer-events-none" />
                {[...redactions.filter((r) => r.pageIndex === redactPageIdx), ...(draftBox ? [draftBox.cur] : [])].map((r) => (
                  <div
                    key={r.id}
                    style={{
                      left: `${r.x}%`,
                      top: `${r.y}%`,
                      width: `${r.width}%`,
                      height: `${r.height}%`,
                      backgroundColor: r.color,
                    }}
                    className="absolute flex items-center justify-center text-[10px] font-bold text-white border border-rose-400 pointer-events-none"
                  >
                    {r.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SubTab 3: Metadata */}
      {subTab === 'metadata' && (
        <div className={`p-5 rounded-2xl border max-w-2xl space-y-4 overflow-y-auto ${cardCls}`}>
          <div className="flex items-center gap-2 font-bold text-sm">
            <FileCog className="w-4 h-4 text-indigo-400" />
            <span>문서 정보(메타데이터) 편집 및 작성자 개인정보 일괄 삭제</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {(
              [
                ['title', '제목 (Title)'],
                ['author', '작성자 (Author)'],
                ['subject', '주제 (Subject)'],
                ['keywords', '키워드 (쉼표 구분)'],
                ['creator', '생성 프로그램 (Creator)'],
                ['producer', 'PDF 변환기 (Producer)'],
              ] as const
            ).map(([k, lbl]) => (
              <div key={k}>
                <label className="font-semibold opacity-75 block mb-1">{lbl}</label>
                <input
                  value={meta[k]}
                  onChange={(e) => setMeta({ ...meta, [k]: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border outline-none ${inputCls}`}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              disabled={isBusy || !activeFile}
              onClick={() => handleSaveMetadata(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
            >
              작성자·속성 개인정보 모두 제거 후 저장
            </button>
            <button
              disabled={isBusy || !activeFile}
              onClick={() => handleSaveMetadata(false)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>수정된 문서 속성 저장</span>
            </button>
          </div>
        </div>
      )}

      {/* SubTab 4: Compression */}
      {subTab === 'compress' && (
        <div className={`p-5 rounded-2xl border max-w-2xl space-y-4 overflow-y-auto ${cardCls}`}>
          <div className="flex items-center gap-2 font-bold text-sm">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>PDF 용량 최적화 압축</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                ['low', '가벼운 압축', '고해상도 유지'],
                ['medium', '균형 압축 (추천)', '이메일/웹 제출 최적'],
                ['high', '최대 압축', '초경량 용량 우선'],
              ] as const
            ).map(([lvl, title, desc]) => (
              <button
                key={lvl}
                onClick={() => setCompressLevel(lvl)}
                className={`p-3 rounded-xl border text-left cursor-pointer ${
                  compressLevel === lvl
                    ? 'border-pink-500 bg-pink-500/15 text-pink-500'
                    : isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="text-xs font-bold">{title}</div>
                <div className="text-[10px] opacity-70 mt-0.5">{desc}</div>
              </button>
            ))}
          </div>

          {compressStats && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> 압축 최적화 완료!
              </span>
              <span>
                <span className="line-through opacity-60 mr-2">{formatBytes(compressStats.before)}</span>
                <strong className="text-emerald-500">{formatBytes(compressStats.after)}</strong>
              </span>
            </div>
          )}

          <button
            disabled={isBusy || !activeFile}
            onClick={handleCompress}
            className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow cursor-pointer disabled:opacity-40"
          >
            {isBusy ? '압축 최적화 중...' : '최적화 압축 실행 및 저장'}
          </button>
        </div>
      )}
    </div>
  );
};

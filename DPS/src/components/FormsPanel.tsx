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
  CheckSquare,
  CircleDot,
  ChevronDownSquare,
  List,
  TextCursorInput,
  MousePointerClick,
  PenTool,
  Download,
  Trash2,
  FileCheck2,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  AppTheme,
  CustomFormField,
  DetectedFormField,
  FormFieldType,
  Language,
  LoadedFile,
  PDFPageInfo,
} from '../types';
import {
  downloadFile,
  exportModifiedPagesPdf,
  inspectExistingFormFields,
  renderHighResPageDataUrl,
  savePdfWithFormFields,
} from '../utils/pdfEngine';

interface FormsPanelProps {
  pages: PDFPageInfo[];
  loadedFiles: LoadedFile[];
  lang: Language;
  theme: AppTheme;
  onApplyFormPdf: (newBytes: Uint8Array) => Promise<void>;
}

export const FormsPanel: React.FC<FormsPanelProps> = ({
  pages,
  loadedFiles,
  theme,
  onApplyFormPdf,
}) => {
  const isLight = theme === 'fresh-white';

  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [activeTool, setActiveTool] = useState<FormFieldType | 'select'>('text');
  const [customFields, setCustomFields] = useState<CustomFormField[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  const [existingFields, setExistingFields] = useState<DetectedFormField[]>([]);
  const [existingUpdates, setExistingUpdates] = useState<Record<string, { value?: string; checked?: boolean }>>({});

  const [hiResUrl, setHiResUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Signature Modal for Signature form field
  const [sigTargetFieldId, setSigTargetFieldId] = useState<string | null>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isSigDrawing, setIsSigDrawing] = useState(false);

  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const activePage = pages[selectedPageIdx] || pages[0];

  useEffect(() => {
    if (selectedPageIdx >= pages.length && pages.length > 0) {
      setSelectedPageIdx(pages.length - 1);
    }
  }, [pages.length, selectedPageIdx]);

  // Load existing AcroForm fields from active file
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (loadedFiles.length === 0) {
        setExistingFields([]);
        return;
      }
      const detected = await inspectExistingFormFields(loadedFiles[0].data);
      if (!cancelled) {
        setExistingFields(detected);
        const initUpd: Record<string, { value?: string; checked?: boolean }> = {};
        detected.forEach((f) => {
          initUpd[f.name] = { value: f.value, checked: f.checked };
        });
        setExistingUpdates(initUpd);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadedFiles]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!activePage) return;
      const f = loadedFiles.find((lf) => lf.id === activePage.fileId);
      if (!f) return;
      try {
        const res = await renderHighResPageDataUrl(f.data, activePage.originalPageIndex + 1, 1.8, f.password);
        if (!cancelled) setHiResUrl(res.dataUrl);
      } catch {
        if (!cancelled) setHiResUrl(activePage.thumbnailUrl);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activePage, loadedFiles]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool === 'select' || !canvasBoxRef.current) return;
    const rect = canvasBoxRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(82, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));

    const id = 'fld_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
    const count = customFields.length + 1;

    const defaults: Record<FormFieldType, Partial<CustomFormField>> = {
      text: { name: `TextField_${count}`, width: 26, height: 5, defaultValue: '' },
      checkbox: { name: `CheckBox_${count}`, width: 3.5, height: 3, checked: true },
      radio: { name: `Option_${count}`, groupName: 'RadioGroup1', width: 3.5, height: 3, checked: true },
      dropdown: { name: `ComboBox_${count}`, width: 24, height: 5, options: ['Option 1', 'Option 2', 'Option 3'] },
      optionlist: { name: `ListBox_${count}`, width: 24, height: 10, options: ['Item A', 'Item B', 'Item C'] },
      button: { name: `Button_${count}`, width: 18, height: 5, buttonLabel: 'Submit' },
      signature: { name: `Signature_${count}`, width: 28, height: 10 },
    };

    const spec: CustomFormField = {
      id,
      pageIndex: selectedPageIdx,
      type: activeTool,
      name: `${activeTool}_${count}`,
      x,
      y,
      width: 24,
      height: 5,
      fontSize: 11,
      ...defaults[activeTool],
    };

    setCustomFields((prev) => [...prev, spec]);
    setSelectedFieldId(id);
    setActiveTool('select');
  };

  const selectedField = customFields.find((f) => f.id === selectedFieldId);
  const updateField = (patch: Partial<CustomFormField>) => {
    if (!selectedFieldId) return;
    setCustomFields((prev) => prev.map((f) => (f.id === selectedFieldId ? { ...f, ...patch } : f)));
  };

  const handleSaveForm = async (flatten: boolean) => {
    if (pages.length === 0) return;
    try {
      setIsSaving(true);
      const filesMap = new Map<string, LoadedFile>();
      loadedFiles.forEach((f) => filesMap.set(f.id, f));
      const unified = await exportModifiedPagesPdf(pages, filesMap);
      const outBytes = await savePdfWithFormFields(unified, customFields, existingUpdates, flatten);

      const baseName = loadedFiles[0]?.name.replace(/\.pdf$/i, '') || 'dotori_form';
      downloadFile(outBytes, `${baseName}_${flatten ? 'flattened' : 'form'}.pdf`);
      await onApplyFormPdf(outBytes);
      setCustomFields([]);
      setSelectedFieldId(null);
      confetti({ particleCount: 70, spread: 60 });
    } catch (err) {
      console.error(err);
      alert('PDF 양식 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const cardCls = isLight ? 'bg-white/95 border-slate-200 text-slate-800' : 'bg-[#12131D]/90 border-white/10 text-gray-200';
  const inputCls = isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/30 border-white/15 text-white';

  const fieldTools: Array<{ id: FormFieldType; icon: any; label: string }> = [
    { id: 'text', icon: TextCursorInput, label: '텍스트 입력란' },
    { id: 'checkbox', icon: CheckSquare, label: '체크박스' },
    { id: 'radio', icon: CircleDot, label: '라디오 버튼' },
    { id: 'dropdown', icon: ChevronDownSquare, label: '콤보박스' },
    { id: 'optionlist', icon: List, label: '리스트박스' },
    { id: 'button', icon: MousePointerClick, label: '푸시 버튼' },
    { id: 'signature', icon: PenTool, label: '전자 서명란' },
  ];

  const pageFields = customFields.filter((f) => f.pageIndex === selectedPageIdx);

  return (
    <div className="flex flex-col h-full gap-2.5 overflow-hidden">
      {/* Top Form Ribbon */}
      <div className={`p-2 rounded-2xl border backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 shrink-0 ${cardCls}`}>
        <div className="flex items-center gap-1 flex-wrap">
          <button
            onClick={() => setActiveTool('select')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              activeTool === 'select' ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white' : 'hover:bg-white/10'
            }`}
          >
            선택/편집
          </button>

          {fieldTools.map((ft) => {
            const Icon = ft.icon;
            return (
              <button
                key={ft.id}
                onClick={() => setActiveTool(ft.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTool === ft.id
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow'
                    : isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-gray-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{ft.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={isSaving || pages.length === 0}
            onClick={() => handleSaveForm(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/30 cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>작성 가능한 양식 PDF 저장</span>
          </button>
          <button
            disabled={isSaving || pages.length === 0}
            onClick={() => handleSaveForm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 shadow cursor-pointer disabled:opacity-40"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>입력값 고정 PDF (평탄화)</span>
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3 overflow-hidden">
        {/* Left Form Field Inspector */}
        <div className={`w-full md:w-80 p-4 rounded-2xl border backdrop-blur-xl flex flex-col gap-3 overflow-y-auto shrink-0 ${cardCls}`}>
          <div>
            <label className="text-[11px] font-bold opacity-70 block mb-1">대상 페이지</label>
            <select
              value={selectedPageIdx}
              onChange={(e) => {
                setSelectedPageIdx(Number(e.target.value));
                setSelectedFieldId(null);
              }}
              className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputCls}`}
            >
              {pages.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {idx + 1} 페이지 ({p.fileName})
                </option>
              ))}
            </select>
          </div>

          {selectedField ? (
            <div className="p-3 rounded-xl border border-pink-500/30 bg-pink-500/5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between font-bold">
                <span>선택 필드: {selectedField.type}</span>
                <button
                  onClick={() => {
                    setCustomFields((prev) => prev.filter((f) => f.id !== selectedField.id));
                    setSelectedFieldId(null);
                  }}
                  className="text-rose-500 p-1 hover:bg-rose-500/10 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <label className="text-[10px] opacity-70 block mb-0.5">필드 이름 (영문 권장)</label>
                <input
                  type="text"
                  value={selectedField.name}
                  onChange={(e) => updateField({ name: e.target.value })}
                  className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`}
                />
              </div>

              {selectedField.type === 'text' && (
                <>
                  <div>
                    <label className="text-[10px] opacity-70 block mb-0.5">기본값 / 입력 값</label>
                    <input
                      type="text"
                      value={selectedField.defaultValue || ''}
                      onChange={(e) => updateField({ defaultValue: e.target.value })}
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`}
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={Boolean(selectedField.multiline)} onChange={(e) => updateField({ multiline: e.target.checked })} className="accent-pink-500" />
                    <span>여러 줄 입력 허용</span>
                  </label>
                </>
              )}

              {(selectedField.type === 'checkbox' || selectedField.type === 'radio') && (
                <>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={Boolean(selectedField.checked)} onChange={(e) => updateField({ checked: e.target.checked })} className="accent-pink-500" />
                    <span>기본 선택됨 (Checked)</span>
                  </label>
                  {selectedField.type === 'radio' && (
                    <div>
                      <label className="text-[10px] opacity-70 block mb-0.5">라디오 그룹명</label>
                      <input
                        type="text"
                        value={selectedField.groupName || 'RadioGroup1'}
                        onChange={(e) => updateField({ groupName: e.target.value })}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`}
                      />
                    </div>
                  )}
                </>
              )}

              {(selectedField.type === 'dropdown' || selectedField.type === 'optionlist') && (
                <div>
                  <label className="text-[10px] opacity-70 block mb-0.5">항목 목록 (쉼표 , 로 구분)</label>
                  <input
                    type="text"
                    value={(selectedField.options || []).join(', ')}
                    onChange={(e) =>
                      updateField({ options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })
                    }
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`}
                  />
                </div>
              )}

              {selectedField.type === 'button' && (
                <div>
                  <label className="text-[10px] opacity-70 block mb-0.5">버튼 라벨</label>
                  <input
                    type="text"
                    value={selectedField.buttonLabel || 'Submit'}
                    onChange={(e) => updateField({ buttonLabel: e.target.value })}
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`}
                  />
                </div>
              )}

              {selectedField.type === 'signature' && (
                <button
                  type="button"
                  onClick={() => setSigTargetFieldId(selectedField.id)}
                  className="w-full py-2 rounded-lg text-xs font-bold bg-pink-500/20 text-pink-500 border border-pink-500/30 cursor-pointer"
                >
                  서명란에 자필 서명 그리기
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] opacity-70">너비 ({Math.round(selectedField.width)}%)</label>
                  <input type="range" min={3} max={80} value={selectedField.width} onChange={(e) => updateField({ width: Number(e.target.value) })} className="w-full accent-pink-500" />
                </div>
                <div>
                  <label className="text-[10px] opacity-70">높이 ({Math.round(selectedField.height)}%)</label>
                  <input type="range" min={2} max={40} value={selectedField.height} onChange={(e) => updateField({ height: Number(e.target.value) })} className="w-full accent-pink-500" />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl border border-dashed border-white/15 text-[11px] opacity-75 leading-relaxed">
              상단에서 양식 도구를 선택하고 오른쪽 문서 위 원하는 위치를 클릭하면 양식 필드가 즉시 배치됩니다.
            </div>
          )}

          {/* Existing Detected AcroForm Fields */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="text-xs font-bold flex justify-between">
              <span>기존 PDF 내장 양식 필드</span>
              <span className="font-mono text-pink-500">{existingFields.length}개</span>
            </div>
            {existingFields.length === 0 ? (
              <div className="text-[11px] opacity-55">열린 문서에 기존 양식 필드가 없습니다.</div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {existingFields.map((ef) => (
                  <div key={ef.name} className="p-2 rounded-xl border border-white/10 bg-black/10 text-xs space-y-1">
                    <div className="font-semibold truncate text-[11px]">
                      {ef.name} <span className="opacity-50">({ef.type})</span>
                    </div>
                    {ef.type === 'checkbox' ? (
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(existingUpdates[ef.name]?.checked)}
                          onChange={(e) =>
                            setExistingUpdates((prev) => ({
                              ...prev,
                              [ef.name]: { ...prev[ef.name], checked: e.target.checked },
                            }))
                          }
                          className="accent-pink-500"
                        />
                        <span>체크됨</span>
                      </label>
                    ) : ef.options.length > 0 ? (
                      <select
                        value={existingUpdates[ef.name]?.value || ''}
                        onChange={(e) =>
                          setExistingUpdates((prev) => ({
                            ...prev,
                            [ef.name]: { ...prev[ef.name], value: e.target.value },
                          }))
                        }
                        className={`w-full px-2 py-1 rounded border text-xs ${inputCls}`}
                      >
                        {ef.options.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={existingUpdates[ef.name]?.value || ''}
                        onChange={(e) =>
                          setExistingUpdates((prev) => ({
                            ...prev,
                            [ef.name]: { ...prev[ef.name], value: e.target.value },
                          }))
                        }
                        className={`w-full px-2 py-1 rounded border text-xs ${inputCls}`}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center Interactive Form Canvas */}
        <div
          className={`flex-1 rounded-2xl border overflow-auto p-6 flex items-start justify-center ${
            isLight ? 'bg-slate-200/70 border-slate-200' : 'bg-[#07070B] border-white/10'
          }`}
        >
          {activePage && (
            <div
              ref={canvasBoxRef}
              onClick={handleCanvasClick}
              style={{ width: '640px' }}
              className={`relative shadow-2xl rounded bg-white select-none shrink-0 ${
                activeTool === 'select' ? 'cursor-default' : 'cursor-crosshair'
              }`}
            >
              <img
                src={hiResUrl || activePage.thumbnailUrl}
                alt="Form Canvas"
                className="w-full h-auto block pointer-events-none select-none"
              />

              {pageFields.map((fld) => {
                const isSel = fld.id === selectedFieldId;
                return (
                  <div
                    key={fld.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFieldId(fld.id);
                    }}
                    style={{
                      left: `${fld.x}%`,
                      top: `${fld.y}%`,
                      width: `${fld.width}%`,
                      height: `${fld.height}%`,
                    }}
                    className={`absolute flex items-center justify-center rounded border-2 text-[11px] font-semibold cursor-pointer overflow-hidden ${
                      isSel
                        ? 'border-pink-500 bg-indigo-500/20 ring-2 ring-pink-500/40'
                        : 'border-indigo-500/80 bg-indigo-500/10'
                    }`}
                  >
                    {fld.type === 'checkbox' && <span>{fld.checked ? '☑' : '☐'}</span>}
                    {fld.type === 'radio' && <span>{fld.checked ? '◉' : '◯'}</span>}
                    {fld.type === 'text' && (
                      <span className="truncate px-1 text-indigo-900">{fld.defaultValue || fld.name}</span>
                    )}
                    {fld.type === 'dropdown' && <span className="truncate px-1 text-indigo-900">{fld.options?.[0] || fld.name} ▾</span>}
                    {fld.type === 'optionlist' && <span className="truncate px-1 text-indigo-900">{(fld.options || []).join(' | ')}</span>}
                    {fld.type === 'button' && (
                      <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px]">{fld.buttonLabel || 'Submit'}</span>
                    )}
                    {fld.type === 'signature' &&
                      (fld.signatureDataUrl ? (
                        <img src={fld.signatureDataUrl} alt="Sig" className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-pink-700">✍ {fld.name}</span>
                      ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Signature Draw Modal for Signature Field */}
      {sigTargetFieldId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${cardCls}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm">서명란 자필 서명 입력</h3>
              <button onClick={() => setSigTargetFieldId(null)} className="p-1 rounded-lg cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <canvas
              ref={sigCanvasRef}
              width={380}
              height={160}
              onMouseDown={(e) => {
                const c = sigCanvasRef.current;
                if (!c) return;
                const ctx = c.getContext('2d')!;
                const r = c.getBoundingClientRect();
                setIsSigDrawing(true);
                ctx.beginPath();
                ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
              }}
              onMouseMove={(e) => {
                if (!isSigDrawing) return;
                const c = sigCanvasRef.current;
                if (!c) return;
                const ctx = c.getContext('2d')!;
                const r = c.getBoundingClientRect();
                ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
                ctx.strokeStyle = '#0F172A';
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.stroke();
              }}
              onMouseUp={() => setIsSigDrawing(false)}
              onMouseLeave={() => setIsSigDrawing(false)}
              className="w-full h-40 bg-white rounded-xl border border-slate-300 cursor-crosshair"
            />
            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => {
                  const c = sigCanvasRef.current;
                  c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
                }}
                className="px-3 py-1.5 rounded-xl text-xs bg-white/10 cursor-pointer"
              >
                지우기
              </button>
              <button
                onClick={() => {
                  const c = sigCanvasRef.current;
                  if (c && sigTargetFieldId) {
                    const url = c.toDataURL('image/png');
                    setCustomFields((prev) =>
                      prev.map((f) => (f.id === sigTargetFieldId ? { ...f, signatureDataUrl: url } : f))
                    );
                    setSigTargetFieldId(null);
                  }
                }}
                className="px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-indigo-600 cursor-pointer"
              >
                서명 적용
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

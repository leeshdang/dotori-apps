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
import { 
  Copy, 
  Star, 
  Trash2, 
  Eye, 
  EyeOff, 
  Save, 
  Sparkles, 
  Wrench, 
  FileJson, 
  Key, 
  Palette, 
  ImageIcon, 
  Download, 
  Check, 
  AlertTriangle,
  Code2,
  Tag,
  FileEdit
} from 'lucide-react';
import { ClipItem, Language } from '../types';
import { translations } from '../i18n/translations';
import { 
  prettifyJson, 
  minifyJson, 
  jsonToTsInterface, 
  escapeJsonString, 
  unescapeJsonString,
  base64Encode,
  base64Decode,
  urlEncode,
  urlDecode,
  htmlEncode,
  htmlDecode,
  decodeJwt,
  toCamelCase,
  toPascalCase,
  toSnakeCase,
  toConstantCase,
  toKebabCase,
  toTitleCase,
  trimWhitespace,
  removeEmptyLines,
  deduplicateLines,
  sortLines,
  stripComments,
  quoteAndJoinComma,
  generateUuid,
  calculateHash,
  convertUnixTimestamp,
  curlToFetch
} from '../utils/transformers';
import { maskContent } from '../utils/security';

interface ClipDetailProps {
  clip: ClipItem | null;
  onUpdateClip: (updated: ClipItem) => void;
  onDeleteClip: (id: string) => void;
  onCopyText: (text: string) => void;
  lang: Language;
}

export const ClipDetail: React.FC<ClipDetailProps> = ({
  clip,
  onUpdateClip,
  onDeleteClip,
  onCopyText,
  lang
}) => {
  const t = translations[lang] || translations.ko;

  const [activeTab, setActiveTab] = useState<'preview' | 'json' | 'jwt' | 'color' | 'image' | 'transforms'>('preview');
  const [contentDraft, setContentDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isMasked, setIsMasked] = useState(false);
  const [transformError, setTransformError] = useState<string | null>(null);
  const [transformSuccess, setTransformSuccess] = useState<string | null>(null);

  // Sync state when clip selection changes
  useEffect(() => {
    if (clip) {
      setContentDraft(clip.content);
      setNoteDraft(clip.note || '');
      setIsMasked(Boolean(clip.hasSecret));
      setTransformError(null);
      setTransformSuccess(null);

      // Auto pick best initial tab
      if (clip.type === 'json') setActiveTab('json');
      else if (clip.type === 'jwt') setActiveTab('jwt');
      else if (clip.type === 'color') setActiveTab('color');
      else if (clip.type === 'image') setActiveTab('image');
      else setActiveTab('preview');
    }
  }, [clip]);

  if (!clip) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 bg-[#0A0A0F]/60">
        <div className="p-4 rounded-3xl bg-white/5 border border-white/10 mb-4 shadow-xl">
          <Code2 className="w-12 h-12 text-slate-400 opacity-60" />
        </div>
        <h3 className="text-base font-bold text-slate-200">{t.detailTitle}</h3>
        <p className="max-w-md text-xs text-slate-400 mt-2 leading-relaxed">
          {t.noClipSelected}
        </p>
      </div>
    );
  }

  const handleApplyTransform = async (transformFn: (src: string) => string | Promise<string>, actionName: string) => {
    try {
      setTransformError(null);
      const res = await transformFn(contentDraft);
      setContentDraft(res);
      setTransformSuccess(`'${actionName}' 완료!`);
      setTimeout(() => setTransformSuccess(null), 2500);

      // Auto update clip content
      onUpdateClip({
        ...clip,
        content: res,
        charCount: res.length,
        lineCount: res.split('\n').length
      });
    } catch (e: any) {
      setTransformError(e.message);
      setTimeout(() => setTransformError(null), 4000);
    }
  };

  const handleSaveNotes = () => {
    onUpdateClip({
      ...clip,
      note: noteDraft,
      content: contentDraft,
      charCount: contentDraft.length,
      lineCount: contentDraft.split('\n').length
    });
  };

  const handleAddTag = () => {
    const trimmed = newTagInput.trim().replace(/^#/, '');
    if (!trimmed) return;
    if (!clip.tags.includes(trimmed)) {
      const updatedTags = [...clip.tags, trimmed];
      onUpdateClip({ ...clip, tags: updatedTags });
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = clip.tags.filter((t) => t !== tagToRemove);
    onUpdateClip({ ...clip, tags: updatedTags });
  };

  const handleDownloadImage = () => {
    if (clip.type !== 'image') return;
    const a = document.createElement('a');
    a.href = clip.content;
    a.download = `dotori-clipboard-image-${Date.now()}.png`;
    a.click();
  };

  const displayContent = isMasked ? maskContent(contentDraft) : contentDraft;

  // JWT inspection
  let jwtInfo: any = null;
  if (clip.type === 'jwt') {
    try {
      jwtInfo = decodeJwt(clip.content);
    } catch (e) {}
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0F] overflow-hidden">
      {/* Detail Top Action Bar */}
      <div className="p-3.5 border-b border-white/10 bg-[#12131D]/80 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-lg bg-pink-500/20 text-pink-400 font-mono text-xs font-bold border border-pink-500/30">
            {clip.type.toUpperCase()}
          </span>
          {clip.languageDetected && (
            <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono text-[11px] font-semibold">
              {clip.languageDetected}
            </span>
          )}
          <span className="text-xs text-slate-400">
            {new Date(clip.timestamp).toLocaleString()}
          </span>
          {clip.hasSecret && (
            <button
              onClick={() => setIsMasked(!isMasked)}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-semibold hover:bg-amber-500/30 transition"
              title={isMasked ? t.unmaskSecret : t.maskSecret}
            >
              {isMasked ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{isMasked ? t.unmaskSecret : t.maskSecret}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Pin */}
          <button
            onClick={() => onUpdateClip({ ...clip, isPinned: !clip.isPinned })}
            className={`p-2 rounded-xl border transition ${
              clip.isPinned
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            title={clip.isPinned ? t.unpinBtn : t.pinBtn}
          >
            <Star className={`w-4 h-4 ${clip.isPinned ? 'fill-amber-400' : ''}`} />
          </button>

          {/* Delete Clip */}
          <button
            onClick={() => onDeleteClip(clip.id)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
            title={t.deleteBtn}
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Copy to OS Clipboard */}
          <button
            onClick={() => onCopyText(contentDraft)}
            className="dotori-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2"
          >
            <Copy className="w-4 h-4" />
            <span>{t.copyToOS}</span>
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="px-4 py-2 border-b border-white/10 bg-[#0E0F18] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              activeTab === 'preview'
                ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-pink-400" />
            <span>{t.tabPreview}</span>
          </button>

          {clip.type === 'json' && (
            <button
              onClick={() => setActiveTab('json')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeTab === 'json'
                  ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileJson className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.tabJson}</span>
            </button>
          )}

          {clip.type === 'jwt' && (
            <button
              onClick={() => setActiveTab('jwt')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeTab === 'jwt'
                  ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.tabJwt}</span>
            </button>
          )}

          {clip.type === 'color' && (
            <button
              onClick={() => setActiveTab('color')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeTab === 'color'
                  ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t.tabColor}</span>
            </button>
          )}

          {clip.type === 'image' && (
            <button
              onClick={() => setActiveTab('image')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeTab === 'image'
                  ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-pink-400" />
              <span>{t.tabImage}</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('transforms')}
            className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              activeTab === 'transforms'
                ? 'bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-white border border-pink-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>{t.tabTransforms}</span>
          </button>
        </div>

        {/* Notifications */}
        <div className="flex items-center gap-2 text-xs">
          {transformSuccess && (
            <span className="flex items-center gap-1 text-emerald-400 font-semibold animate-in fade-in">
              <Check className="w-3.5 h-3.5" />
              <span>{transformSuccess}</span>
            </span>
          )}
          {transformError && (
            <span className="flex items-center gap-1 text-red-400 font-semibold animate-in fade-in">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{transformError}</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Tab Content Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col">
        {/* Tab 1: Preview & Code Editor */}
        {activeTab === 'preview' && (
          <div className="flex-1 flex flex-col space-y-3">
            <div className="flex-1 flex flex-col bg-[#12131D] rounded-2xl border border-white/10 overflow-hidden shadow-inner">
              <div className="px-4 py-2 border-b border-white/5 bg-[#0A0A0F]/50 flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono">
                  {contentDraft.length} {t.chars} · {contentDraft.split('\n').length} {t.lines}
                </span>
                <span className="text-[11px] text-slate-400">직접 편집 가능 (Auto-sync)</span>
              </div>
              <textarea
                value={displayContent}
                onChange={(e) => {
                  if (!isMasked) {
                    setContentDraft(e.target.value);
                    onUpdateClip({
                      ...clip,
                      content: e.target.value,
                      charCount: e.target.value.length,
                      lineCount: e.target.value.split('\n').length
                    });
                  }
                }}
                readOnly={isMasked}
                className="flex-1 w-full p-4 bg-transparent font-mono text-xs text-slate-100 leading-relaxed resize-none focus:outline-none"
                placeholder="Content..."
                spellCheck={false}
              />
            </div>
          </div>
        )}

        {/* Tab 2: JSON Interactive Tree Viewer */}
        {activeTab === 'json' && (
          <div className="flex-1 flex flex-col space-y-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleApplyTransform((s) => prettifyJson(s, 2), 'JSON Prettify (2sp)')}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-emerald-400 transition"
              >
                {t.jsonPrettify2}
              </button>
              <button
                onClick={() => handleApplyTransform(minifyJson, 'JSON Minify')}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition"
              >
                {t.jsonMinify}
              </button>
              <button
                onClick={() => handleApplyTransform((s) => jsonToTsInterface(s, 'DataModel'), 'To TypeScript Interface')}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-indigo-400 transition"
              >
                {t.jsonToTs}
              </button>
            </div>

            <div className="flex-1 bg-[#12131D] rounded-2xl border border-white/10 p-4 font-mono text-xs text-emerald-300 overflow-auto whitespace-pre-wrap">
              {contentDraft}
            </div>
          </div>
        )}

        {/* Tab 3: JWT Inspector */}
        {activeTab === 'jwt' && jwtInfo && (
          <div className="flex-1 flex flex-col space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Header Box */}
              <div className="bg-[#12131D] p-4 rounded-2xl border border-red-500/30">
                <div className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2">
                  Header (Algorithm & Token Type)
                </div>
                <pre className="font-mono text-xs text-red-200 bg-[#0A0A0F]/60 p-3 rounded-xl overflow-x-auto">
                  {JSON.stringify(jwtInfo.header, null, 2)}
                </pre>
              </div>

              {/* Payload Box */}
              <div className="bg-[#12131D] p-4 rounded-2xl border border-indigo-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    Payload (Data Claims)
                  </span>
                  {jwtInfo.expiresAt && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        jwtInfo.isExpired
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {jwtInfo.isExpired ? '만료됨 (EXPIRED)' : '유효함 (VALID)'}
                    </span>
                  )}
                </div>
                <pre className="font-mono text-xs text-indigo-200 bg-[#0A0A0F]/60 p-3 rounded-xl overflow-x-auto">
                  {JSON.stringify(jwtInfo.payload, null, 2)}
                </pre>
                {jwtInfo.expiresAt && (
                  <div className="mt-2 text-[11px] text-slate-400">
                    만료일시: {jwtInfo.expiresAt}
                  </div>
                )}
              </div>
            </div>

            {/* Signature Box */}
            <div className="bg-[#12131D] p-4 rounded-2xl border border-cyan-500/30">
              <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                Signature
              </div>
              <div className="font-mono text-xs text-cyan-200 break-all bg-[#0A0A0F]/60 p-3 rounded-xl">
                {jwtInfo.signature}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Color Swatch & Converter */}
        {activeTab === 'color' && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
            <div
              className="w-40 h-40 rounded-3xl border-4 border-white/20 shadow-2xl transition transform hover:scale-105"
              style={{ backgroundColor: clip.content }}
            />

            <div className="bg-[#12131D] border border-white/10 rounded-2xl p-5 w-full max-w-md space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">HEX</span>
                <span className="font-mono text-sm font-bold text-white">{clip.content}</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Image Viewer */}
        {activeTab === 'image' && (
          <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-4">
            <div className="max-w-full max-h-[60vh] overflow-hidden rounded-2xl border border-white/10 bg-[#12131D] p-2 shadow-2xl flex items-center justify-center">
              <img
                src={clip.content}
                alt="Clipboard Image"
                className="max-h-[55vh] max-w-full object-contain rounded-xl"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadImage}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white flex items-center gap-2 transition"
              >
                <Download className="w-4 h-4 text-pink-400" />
                <span>이미지 파일로 다운로드</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 6: Developer Transforms Toolkit */}
        {activeTab === 'transforms' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* JSON Tools */}
            <div className="bg-[#12131D] p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-2">
                <FileJson className="w-4 h-4" />
                <span>{t.transformJsonGroup}</span>
              </div>
              <button
                onClick={() => handleApplyTransform((s) => prettifyJson(s, 2), 'JSON Prettify 2sp')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.jsonPrettify2}
              </button>
              <button
                onClick={() => handleApplyTransform((s) => prettifyJson(s, 4), 'JSON Prettify 4sp')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.jsonPrettify4}
              </button>
              <button
                onClick={() => handleApplyTransform(minifyJson, 'JSON Minify')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.jsonMinify}
              </button>
              <button
                onClick={() => handleApplyTransform((s) => jsonToTsInterface(s, 'DataModel'), 'JSON ➔ TypeScript Interface')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.jsonToTs}
              </button>
              <button
                onClick={() => handleApplyTransform(escapeJsonString, 'JSON Escape')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.jsonEscape}
              </button>
              <button
                onClick={() => handleApplyTransform(unescapeJsonString, 'JSON Unescape')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.jsonUnescape}
              </button>
            </div>

            {/* Encoding & Decoding */}
            <div className="bg-[#12131D] p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 mb-2">
                <Wrench className="w-4 h-4" />
                <span>{t.transformEncodingGroup}</span>
              </div>
              <button
                onClick={() => handleApplyTransform(base64Encode, 'Base64 Encode')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.b64Encode}
              </button>
              <button
                onClick={() => handleApplyTransform(base64Decode, 'Base64 Decode')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.b64Decode}
              </button>
              <button
                onClick={() => handleApplyTransform(urlEncode, 'URL Encode')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.urlEncode}
              </button>
              <button
                onClick={() => handleApplyTransform(urlDecode, 'URL Decode')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.urlDecode}
              </button>
              <button
                onClick={() => handleApplyTransform(htmlEncode, 'HTML Entity Encode')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.htmlEncode}
              </button>
              <button
                onClick={() => handleApplyTransform(htmlDecode, 'HTML Entity Decode')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.htmlDecode}
              </button>
            </div>

            {/* Case Converters */}
            <div className="bg-[#12131D] p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="text-xs font-bold text-pink-400 flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4" />
                <span>{t.transformCaseGroup}</span>
              </div>
              <button
                onClick={() => handleApplyTransform(toCamelCase, 'to camelCase')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.caseCamel}
              </button>
              <button
                onClick={() => handleApplyTransform(toPascalCase, 'to PascalCase')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.casePascal}
              </button>
              <button
                onClick={() => handleApplyTransform(toSnakeCase, 'to snake_case')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.caseSnake}
              </button>
              <button
                onClick={() => handleApplyTransform(toConstantCase, 'to CONSTANT_CASE')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.caseConstant}
              </button>
              <button
                onClick={() => handleApplyTransform(toKebabCase, 'to kebab-case')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.caseKebab}
              </button>
              <button
                onClick={() => handleApplyTransform(toTitleCase, 'to Title Case')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.caseTitle}
              </button>
            </div>

            {/* Code Cleaning & Formatting */}
            <div className="bg-[#12131D] p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="text-xs font-bold text-cyan-400 flex items-center gap-1.5 mb-2">
                <Wrench className="w-4 h-4" />
                <span>{t.transformCleanGroup}</span>
              </div>
              <button
                onClick={() => handleApplyTransform(trimWhitespace, 'Trim')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.cleanTrim}
              </button>
              <button
                onClick={() => handleApplyTransform(removeEmptyLines, 'Remove Empty Lines')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.cleanRemoveEmpty}
              </button>
              <button
                onClick={() => handleApplyTransform(deduplicateLines, 'Deduplicate Lines')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.cleanDeduplicate}
              </button>
              <button
                onClick={() => handleApplyTransform((s) => sortLines(s, 'asc'), 'Sort A-Z')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.cleanSortAsc}
              </button>
              <button
                onClick={() => handleApplyTransform((s) => sortLines(s, 'desc'), 'Sort Z-A')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.cleanSortDesc}
              </button>
              <button
                onClick={() => handleApplyTransform(stripComments, 'Strip Comments')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.cleanStripComments}
              </button>
              <button
                onClick={() => handleApplyTransform(quoteAndJoinComma, 'Quote & Comma Join')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.cleanQuoteComma}
              </button>
            </div>

            {/* Quick Generators */}
            <div className="bg-[#12131D] p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4" />
                <span>{t.transformGenGroup}</span>
              </div>
              <button
                onClick={() => handleApplyTransform(generateUuid, 'Generate UUID')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.genUuid}
              </button>
              <button
                onClick={() => handleApplyTransform((s) => calculateHash(s, 'SHA-256'), 'SHA-256 Hash')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.genHash}
              </button>
              <button
                onClick={() => handleApplyTransform(convertUnixTimestamp, 'Timestamp Convert')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.genTimestamp}
              </button>
              <button
                onClick={() => handleApplyTransform(curlToFetch, 'cURL to Fetch()')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
              >
                {t.genCurlToFetch}
              </button>
            </div>
          </div>
        )}

        {/* Bottom Metadata & Notes Section */}
        <div className="mt-4 pt-4 border-t border-white/10 bg-[#12131D]/60 p-4 rounded-2xl border border-white/5 space-y-3 shrink-0">
          {/* Notes Input */}
          <div className="flex items-center gap-2">
            <FileEdit className="w-4 h-4 text-indigo-400 shrink-0" />
            <input
              type="text"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onBlur={handleSaveNotes}
              placeholder={t.notePlaceholder}
              className="flex-1 bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500/50"
            />
          </div>

          {/* Tags Manager */}
          <div className="flex flex-wrap items-center gap-2">
            <Tag className="w-4 h-4 text-pink-400 shrink-0" />
            {clip.tags && clip.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pink-500/15 border border-pink-500/30 text-pink-300 text-xs"
              >
                <span>#{tag}</span>
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-white transition ml-1 text-pink-400"
                >
                  ×
                </button>
              </span>
            ))}
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder={t.tagPlaceholder}
                className="w-32 bg-[#0A0A0F] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-pink-500/50"
              />
              <button
                onClick={handleAddTag}
                className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 font-semibold transition"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

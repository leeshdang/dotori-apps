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
import { 
  BookOpen, 
  Copy, 
  Plus, 
  Trash2, 
  Search, 
  Code, 
  Check, 
  X,
  Tag
} from 'lucide-react';
import { SnippetTemplate, Language } from '../types';
import { translations } from '../i18n/translations';

interface SnippetVaultProps {
  snippets: SnippetTemplate[];
  onAddSnippet: (snip: SnippetTemplate) => void;
  onDeleteSnippet: (id: string) => void;
  onCopySnippet: (code: string) => void;
  lang: Language;
}

export const SnippetVault: React.FC<SnippetVaultProps> = ({
  snippets,
  onAddSnippet,
  onDeleteSnippet,
  onCopySnippet,
  lang
}) => {
  const t = translations[lang] || translations.ko;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newCategory, setNewCategory] = useState<any>('custom');
  const [newTags, setNewTags] = useState('');

  const categories = ['all', 'react', 'api', 'git', 'docker', 'sql', 'regex', 'custom'];

  const filtered = snippets.filter((s) => {
    const matchesCat = selectedCategory === 'all' || s.category === selectedCategory;
    const matchesSearch =
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCode.trim()) return;

    const tagsArray = newTags
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const newSnip: SnippetTemplate = {
      id: 'custom-' + Date.now(),
      title: newTitle.trim(),
      description: newDesc.trim(),
      category: newCategory,
      code: newCode,
      language: 'text',
      tags: tagsArray,
      isBuiltin: false
    };

    onAddSnippet(newSnip);
    setIsAdding(false);
    setNewTitle('');
    setNewDesc('');
    setNewCode('');
    setNewTags('');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0F] overflow-hidden">
      {/* Top Header & Search */}
      <div className="p-4 border-b border-white/10 bg-[#12131D]/80 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">{t.vaultTitle}</h2>
            <p className="text-[11px] text-slate-400">자주 쓰는 코드 템플릿 & 명령어를 즉시 복사</p>
          </div>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="dotori-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{t.vaultAdd}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 border-b border-white/10 bg-[#0E0F18] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg uppercase text-[11px] font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="스니펫 검색..."
            className="w-full pl-8 pr-3 py-1.5 bg-[#12131D] border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-purple-500/50"
          />
        </div>
      </div>

      {/* Snippet Grid */}
      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center p-12 text-slate-400 text-xs text-center">
            <BookOpen className="w-10 h-10 text-slate-500 mb-2 opacity-40" />
            <p className="font-semibold text-slate-300">{t.vaultEmpty}</p>
          </div>
        ) : (
          filtered.map((snip) => (
            <div
              key={snip.id}
              className="group bg-[#12131D] border border-white/10 hover:border-purple-500/40 rounded-2xl p-4 flex flex-col justify-between transition-all hover:shadow-xl hover:shadow-purple-500/5"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono text-[10px] uppercase font-bold">
                      {snip.category}
                    </span>
                    <h3 className="text-xs font-bold text-white group-hover:text-purple-300 transition">
                      {snip.title}
                    </h3>
                  </div>

                  {!snip.isBuiltin && (
                    <button
                      onClick={() => onDeleteSnippet(snip.id)}
                      className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete Snippet"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2 mb-3">
                  {snip.description}
                </p>

                <div className="relative rounded-xl bg-[#0A0A0F] border border-white/5 p-3 overflow-hidden font-mono text-xs text-slate-200">
                  <pre className="max-h-36 overflow-y-auto no-scrollbar whitespace-pre-wrap break-all text-[11px] leading-relaxed">
                    {snip.code}
                  </pre>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-1 overflow-hidden">
                  {snip.tags.map((t, idx) => (
                    <span key={idx} className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-slate-400">
                      #{t}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => onCopySnippet(snip.code)}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.vaultInsert}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add New Snippet Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-[#12131D] border border-white/15 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-purple-400" />
                <span>{t.vaultAdd}</span>
              </h3>
              <button
                onClick={() => setIsAdding(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">제목 (Title)</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="예: My Auth Middleware"
                  className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">카테고리</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value="react">React</option>
                  <option value="api">API / Fetch</option>
                  <option value="git">Git</option>
                  <option value="docker">Docker</option>
                  <option value="sql">SQL</option>
                  <option value="regex">Regex</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">설명 (Description)</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="스니펫 설명..."
                  className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">코드 내용 (Code / Command)</label>
                <textarea
                  required
                  rows={6}
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="코드나 명령어를 입력하세요..."
                  className="w-full p-3 bg-[#0A0A0F] border border-white/10 rounded-xl font-mono text-xs text-white focus:outline-none focus:border-purple-500/50 leading-relaxed resize-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">태그 (쉼표로 구분)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="auth, express, middleware"
                  className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500/50"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/15 transition"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="dotori-btn-primary px-5 py-2 rounded-xl text-xs font-semibold"
                >
                  저장하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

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
  X, 
  Wrench, 
  Sparkles, 
  Copy, 
  Check, 
  Hash, 
  Clock, 
  Code, 
  Key,
  Database
} from 'lucide-react';
import { generateUuid, calculateHash, convertUnixTimestamp, curlToFetch } from '../utils/transformers';

interface DevToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCopyToClipboard: (text: string) => void;
}

export const DevToolsModal: React.FC<DevToolsModalProps> = ({
  isOpen,
  onClose,
  onCopyToClipboard
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'uuid' | 'hash' | 'timestamp' | 'curl' | 'dummy'>('uuid');

  // UUID State
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUppercase, setUuidUppercase] = useState(false);
  const [uuidHyphens, setUuidHyphens] = useState(true);
  const [generatedUuids, setGeneratedUuids] = useState<string[]>([]);

  // Hash State
  const [hashInput, setHashInput] = useState('');
  const [sha256Result, setSha256Result] = useState('');
  const [sha1Result, setSha1Result] = useState('');

  // Timestamp State
  const [timeInput, setTimeInput] = useState(String(Math.floor(Date.now() / 1000)));
  const [timeResult, setTimeResult] = useState('');

  // cURL State
  const [curlInput, setCurlInput] = useState("curl -X POST https://api.example.com/v1/users -H 'Content-Type: application/json' -d '{\"name\":\"Alex\"}'");
  const [curlResult, setCurlResult] = useState('');

  // Dummy JSON State
  const [dummyType, setDummyType] = useState<'user' | 'product' | 'apiResponse'>('user');
  const [dummyResult, setDummyResult] = useState('');

  const handleGenerateUuids = () => {
    const list: string[] = [];
    for (let i = 0; i < uuidCount; i++) {
      let u = generateUuid();
      if (!uuidHyphens) u = u.replace(/-/g, '');
      if (uuidUppercase) u = u.toUpperCase();
      list.push(u);
    }
    setGeneratedUuids(list);
  };

  const handleComputeHash = async (val: string) => {
    setHashInput(val);
    if (!val) {
      setSha256Result('');
      setSha1Result('');
      return;
    }
    try {
      const s256 = await calculateHash(val, 'SHA-256');
      const s1 = await calculateHash(val, 'SHA-1');
      setSha256Result(s256);
      setSha1Result(s1);
    } catch (e) {}
  };

  const handleConvertTime = (val: string) => {
    setTimeInput(val);
    try {
      setTimeResult(convertUnixTimestamp(val));
    } catch (e: any) {
      setTimeResult(e.message);
    }
  };

  const handleConvertCurl = (val: string) => {
    setCurlInput(val);
    try {
      setCurlResult(curlToFetch(val));
    } catch (e: any) {
      setCurlResult('Error converting cURL: ' + e.message);
    }
  };

  const handleGenerateDummy = (type: 'user' | 'product' | 'apiResponse') => {
    setDummyType(type);
    let sample: any = {};
    if (type === 'user') {
      sample = {
        id: generateUuid(),
        name: 'Alex Developer',
        email: 'alex.dev@example.com',
        role: 'Senior FullStack Engineer',
        skills: ['TypeScript', 'React', 'Go', 'Docker', 'PostgreSQL'],
        createdAt: new Date().toISOString()
      };
    } else if (type === 'product') {
      sample = {
        id: 'prod_' + Math.floor(Math.random() * 90000 + 10000),
        title: 'Dotori Mechanical Keyboard Pro',
        price: 189.99,
        currency: 'USD',
        inStock: true,
        tags: ['hardware', 'peripherals', 'developer-gear'],
        rating: 4.9
      };
    } else {
      sample = {
        status: 200,
        success: true,
        message: 'Request processed successfully',
        data: {
          itemsCount: 3,
          page: 1,
          hasNext: false
        },
        timestamp: Date.now()
      };
    }
    setDummyResult(JSON.stringify(sample, null, 2));
  };

  // Initial trigger
  React.useEffect(() => {
    handleGenerateUuids();
    handleComputeHash('Hello, Dotori Clip Board!');
    handleConvertTime(String(Math.floor(Date.now() / 1000)));
    handleConvertCurl(curlInput);
    handleGenerateDummy('user');
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#12131D] border border-white/15 rounded-3xl p-6 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-pink-500 to-indigo-500 text-white shadow-md">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">개발자 유틸리티 & 생성기</h2>
              <p className="text-xs text-slate-400">UUID, 해시, 타임스탬프, cURL 변환, 더미 데이터</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-2 py-3 border-b border-white/10 overflow-x-auto no-scrollbar shrink-0 text-xs">
          <button
            onClick={() => setActiveTab('uuid')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'uuid'
                ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>UUID v4</span>
          </button>

          <button
            onClick={() => setActiveTab('hash')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'hash'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            <span>해시 계산</span>
          </button>

          <button
            onClick={() => setActiveTab('timestamp')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'timestamp'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>타임스탬프</span>
          </button>

          <button
            onClick={() => setActiveTab('curl')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'curl'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>cURL ➔ Fetch</span>
          </button>

          <button
            onClick={() => setActiveTab('dummy')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'dummy'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Dummy JSON</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {/* 1. UUID Tab */}
          {activeTab === 'uuid' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0A0A0F]/60 p-3 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4 text-xs text-slate-300">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={uuidUppercase}
                      onChange={(e) => setUuidUppercase(e.target.checked)}
                      className="rounded bg-white/10 text-pink-500 focus:ring-0"
                    />
                    <span>대문자 (UPPERCASE)</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={uuidHyphens}
                      onChange={(e) => setUuidHyphens(e.target.checked)}
                      className="rounded bg-white/10 text-pink-500 focus:ring-0"
                    />
                    <span>하이픈 포함 (-)</span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={uuidCount}
                    onChange={(e) => setUuidCount(Number(e.target.value))}
                    className="px-2 py-1 bg-[#12131D] border border-white/10 rounded-lg text-xs text-white"
                  >
                    <option value={1}>1개</option>
                    <option value={5}>5개</option>
                    <option value={10}>10개</option>
                    <option value={20}>20개</option>
                  </select>

                  <button
                    onClick={handleGenerateUuids}
                    className="dotori-btn-primary px-3 py-1 rounded-xl text-xs font-semibold"
                  >
                    새로 생성
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {generatedUuids.map((u, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#0A0A0F] border border-white/5 hover:border-pink-500/30 transition group"
                  >
                    <span className="font-mono text-xs text-pink-300">{u}</span>
                    <button
                      onClick={() => onCopyToClipboard(u)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                      title="Copy"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => onCopyToClipboard(generatedUuids.join('\n'))}
                className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4 text-pink-400" />
                <span>전체 복사 (줄바꿈 구분)</span>
              </button>
            </div>
          )}

          {/* 2. Hash Tab */}
          {activeTab === 'hash' && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">입력 텍스트 (Input String)</label>
                <input
                  type="text"
                  value={hashInput}
                  onChange={(e) => handleComputeHash(e.target.value)}
                  placeholder="해시를 계산할 텍스트를 입력하세요..."
                  className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-2 pt-2">
                <div className="bg-[#0A0A0F] p-3 rounded-xl border border-white/5 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-indigo-400 font-bold">
                    <span>SHA-256</span>
                    <button
                      onClick={() => onCopyToClipboard(sha256Result)}
                      className="text-slate-400 hover:text-white transition"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="font-mono text-xs text-slate-200 break-all">{sha256Result || '-'}</div>
                </div>

                <div className="bg-[#0A0A0F] p-3 rounded-xl border border-white/5 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-pink-400 font-bold">
                    <span>SHA-1</span>
                    <button
                      onClick={() => onCopyToClipboard(sha1Result)}
                      className="text-slate-400 hover:text-white transition"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="font-mono text-xs text-slate-200 break-all">{sha1Result || '-'}</div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Timestamp Tab */}
          {activeTab === 'timestamp' && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-slate-400 font-semibold">Unix Timestamp 또는 ISO 날짜</label>
                  <button
                    onClick={() => handleConvertTime(String(Math.floor(Date.now() / 1000)))}
                    className="text-[11px] text-emerald-400 hover:underline"
                  >
                    현재 시각 적용
                  </button>
                </div>
                <input
                  type="text"
                  value={timeInput}
                  onChange={(e) => handleConvertTime(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="bg-[#0A0A0F] p-4 rounded-xl border border-white/5">
                <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap leading-relaxed">
                  {timeResult}
                </pre>
              </div>
            </div>
          )}

          {/* 4. cURL Tab */}
          {activeTab === 'curl' && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">cURL 명령 붙여넣기</label>
                <textarea
                  rows={4}
                  value={curlInput}
                  onChange={(e) => handleConvertCurl(e.target.value)}
                  className="w-full p-3 bg-[#0A0A0F] border border-white/10 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-cyan-500/50 resize-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-cyan-400 font-bold">JavaScript fetch() 변환 결과</span>
                  <button
                    onClick={() => onCopyToClipboard(curlResult)}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>복사</span>
                  </button>
                </div>
                <pre className="p-3 bg-[#0A0A0F] rounded-xl border border-white/5 font-mono text-xs text-cyan-200 overflow-x-auto whitespace-pre-wrap">
                  {curlResult}
                </pre>
              </div>
            </div>
          )}

          {/* 5. Dummy JSON Tab */}
          {activeTab === 'dummy' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleGenerateDummy('user')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    dummyType === 'user' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-white/5 text-slate-400'
                  }`}
                >
                  User Profile
                </button>
                <button
                  onClick={() => handleGenerateDummy('product')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    dummyType === 'product' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-white/5 text-slate-400'
                  }`}
                >
                  Product Item
                </button>
                <button
                  onClick={() => handleGenerateDummy('apiResponse')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    dummyType === 'apiResponse' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-white/5 text-slate-400'
                  }`}
                >
                  API Response
                </button>
              </div>

              <div className="relative bg-[#0A0A0F] rounded-xl border border-white/5 p-4 font-mono text-xs text-purple-200">
                <button
                  onClick={() => onCopyToClipboard(dummyResult)}
                  className="absolute top-3 right-3 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-white flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>복사</span>
                </button>
                <pre className="overflow-x-auto">{dummyResult}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

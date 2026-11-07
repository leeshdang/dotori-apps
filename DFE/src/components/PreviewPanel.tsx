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
  FileText,
  Image as ImageIcon,
  Film,
  Music,
  FileCode,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Copy,
  Check,
  ExternalLink,
  FolderOpen,
  Hash,
  ShieldAlert,
  Eye,
  Code2,
  FileSpreadsheet,
  File as GenericFile,
  X,
  Volume2,
  Maximize2
} from 'lucide-react';
import { FileItem } from '../types';
import { fsService } from '../services/fsService';
import { Translations } from '../i18n/translations';

interface PreviewPanelProps {
  selectedFile: FileItem | null;
  onClose: () => void;
  onFileDeleted?: (path: string) => void;
  t: Translations;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  selectedFile,
  onClose,
  onFileDeleted,
  t
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [textContent, setTextContent] = useState<string>('');
  const [textLoading, setTextLoading] = useState(false);
  const [isMarkdownRendered, setIsMarkdownRendered] = useState(true);
  const [copied, setCopied] = useState(false);
  const [hashes, setHashes] = useState<{ md5: string; sha1: string; sha256: string } | null>(null);
  const [hashLoading, setHashLoading] = useState(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState(1);

  // Reset controls when selection changes
  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setHashes(null);
    setTextContent('');
    setCopied(false);

    if (selectedFile && isTextOrCode(selectedFile.ext)) {
      setTextLoading(true);
      fsService.readFileText(selectedFile.path)
        .then(res => {
          setTextContent(res.content || '');
          setTextLoading(false);
        })
        .catch(() => setTextLoading(false));
    }
  }, [selectedFile?.path]);

  if (!selectedFile || selectedFile.isDirectory) {
    return (
      <div className="w-80 lg:w-96 bg-[#0E0F18]/90 border-l border-white/10 flex flex-col items-center justify-center p-6 text-center select-none text-gray-500">
        <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-gray-400">
          <Eye className="w-8 h-8 opacity-50" />
        </div>
        <h4 className="text-sm font-semibold text-gray-300 mb-1">{t.previewTitle}</h4>
        <p className="text-xs text-gray-400 max-w-[220px] leading-relaxed">
          {t.noFileSelected}
        </p>
      </div>
    );
  }

  const ext = selectedFile.ext.toLowerCase();
  const fileUrl = fsService.getFileUrl(selectedFile.path);

  function isImage(e: string) {
    return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp', '.ico'].includes(e);
  }
  function isVideo(e: string) {
    return ['.mp4', '.webm', '.mkv', '.ogg', '.mov', '.avi'].includes(e);
  }
  function isAudio(e: string) {
    return ['.mp3', '.wav', '.ogg', '.flac', '.aac', '.m4a'].includes(e);
  }
  function isPdf(e: string) {
    return e === '.pdf';
  }
  function isTextOrCode(e: string) {
    return [
      '.txt', '.md', '.json', '.js', '.ts', '.jsx', '.tsx', '.html', '.css',
      '.scss', '.py', '.java', '.c', '.cpp', '.h', '.cs', '.go', '.rs',
      '.php', '.sql', '.sh', '.bat', '.ps1', '.yaml', '.yml', '.xml', '.log',
      '.env', '.gitignore'
    ].includes(e);
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCalculateHash = async () => {
    if (!selectedFile) return;
    setHashLoading(true);
    try {
      const result = await fsService.calculateHash(selectedFile.path);
      setHashes(result);
    } catch {}
    setHashLoading(false);
  };

  const handleShred = async () => {
    if (!selectedFile) return;
    if (window.confirm(`[보안 완전 삭제] "${selectedFile.name}" 파일을 영구 파쇄하시겠습니까? 데이터 0-overwrite 후 삭제되므로 절대 복구할 수 없습니다.`)) {
      await fsService.shredFile(selectedFile.path);
      onFileDeleted?.(selectedFile.path);
      onClose();
    }
  };

  return (
    <div className="w-80 lg:w-[420px] bg-[#0E0F18]/95 border-l border-white/10 flex flex-col h-full shrink-0 overflow-hidden select-none">
      {/* Top Header */}
      <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-[#12131D]/80">
        <div className="flex items-center gap-2 truncate flex-1 mr-2">
          {isImage(ext) && <ImageIcon className="w-4 h-4 text-pink-400 shrink-0" />}
          {isVideo(ext) && <Film className="w-4 h-4 text-indigo-400 shrink-0" />}
          {isAudio(ext) && <Music className="w-4 h-4 text-cyan-400 shrink-0" />}
          {isPdf(ext) && <FileSpreadsheet className="w-4 h-4 text-rose-400 shrink-0" />}
          {isTextOrCode(ext) && <FileCode className="w-4 h-4 text-emerald-400 shrink-0" />}
          {!isImage(ext) && !isVideo(ext) && !isAudio(ext) && !isPdf(ext) && !isTextOrCode(ext) && (
            <GenericFile className="w-4 h-4 text-gray-400 shrink-0" />
          )}
          <span className="text-xs font-bold text-gray-200 truncate" title={selectedFile.name}>
            {selectedFile.name}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => fsService.openExternal(selectedFile.path, false)}
            title={t.openExternal}
            className="p-1.5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => fsService.openExternal(selectedFile.path, true)}
            title={t.openInExplorer}
            className="p-1.5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition"
          >
            <FolderOpen className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Preview Viewport */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* 1. Image Preview */}
        {isImage(ext) && (
          <div className="flex flex-col items-center">
            <div className="w-full h-64 bg-[#0A0A0F] rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden relative group">
              <img
                src={fileUrl}
                alt={selectedFile.name}
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
                className="max-h-full max-w-full object-contain select-none"
              />

              {/* Floating Image Control Bar */}
              <div className="absolute bottom-2.5 flex items-center gap-1.5 bg-[#12131D]/90 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-full shadow-lg opacity-85 group-hover:opacity-100 transition">
                <button
                  onClick={() => setZoom(prev => Math.max(0.2, prev - 0.2))}
                  className="p-1 hover:text-pink-400 transition"
                  title={t.zoomOut}
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-mono w-10 text-center text-gray-300">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => setZoom(prev => Math.min(4, prev + 0.2))}
                  className="p-1 hover:text-pink-400 transition"
                  title={t.zoomIn}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-3 bg-white/20 mx-1"></div>
                <button
                  onClick={() => setRotation(prev => (prev + 90) % 360)}
                  className="p-1 hover:text-indigo-400 transition"
                  title={t.rotate}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Video Preview */}
        {isVideo(ext) && (
          <div className="w-full bg-[#0A0A0F] rounded-2xl border border-white/10 overflow-hidden flex flex-col">
            <video
              src={fileUrl}
              controls
              autoPlay={false}
              className="w-full max-h-64 object-contain bg-black"
              ref={(el) => {
                if (el) el.playbackRate = videoPlaybackRate;
              }}
            />
            <div className="p-2.5 bg-white/5 border-t border-white/10 flex items-center justify-between text-xs text-gray-300">
              <span className="text-[11px] text-gray-400">속도 조절</span>
              <div className="flex gap-1">
                {[0.5, 1.0, 1.5, 2.0].map(rate => (
                  <button
                    key={rate}
                    onClick={() => setVideoPlaybackRate(rate)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                      videoPlaybackRate === rate
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. Audio Preview */}
        {isAudio(ext) && (
          <div className="w-full bg-[#12131D] rounded-2xl border border-white/10 p-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 border border-cyan-500/30 flex items-center justify-center mb-3">
              <Music className="w-8 h-8 text-cyan-400 animate-pulse" />
            </div>
            <span className="text-xs font-semibold text-gray-200 mb-3 truncate max-w-[200px]">
              {selectedFile.name}
            </span>
            <audio src={fileUrl} controls className="w-full h-10 rounded-lg" />
          </div>
        )}

        {/* 4. PDF Preview */}
        {isPdf(ext) && (
          <div className="w-full h-80 bg-[#0A0A0F] rounded-2xl border border-white/10 overflow-hidden flex flex-col">
            <div className="px-3 py-1.5 bg-white/5 border-b border-white/10 flex items-center justify-between text-xs">
              <span className="font-medium text-gray-300">PDF 문서 뷰어</span>
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-pink-400 hover:text-pink-300 text-[11px] flex items-center gap-1"
              >
                <span>새 창 전체화면</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <iframe
              src={fileUrl}
              title={selectedFile.name}
              className="w-full flex-1 border-none bg-white"
            />
          </div>
        )}

        {/* 5. Code & Text Preview */}
        {isTextOrCode(ext) && (
          <div className="w-full bg-[#0A0A0F] rounded-2xl border border-white/10 overflow-hidden flex flex-col max-h-[460px]">
            {/* Toolbar */}
            <div className="px-3 py-2 bg-[#12131D] border-b border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-emerald-400">
                  {ext.replace('.', '')}
                </span>
                {ext === '.md' && (
                  <div className="flex rounded-lg bg-black/40 p-0.5 border border-white/10 text-[10px]">
                    <button
                      onClick={() => setIsMarkdownRendered(true)}
                      className={`px-2 py-0.5 rounded transition ${isMarkdownRendered ? 'bg-pink-500/25 text-pink-300 font-bold' : 'text-gray-400'}`}
                    >
                      {t.rendered}
                    </button>
                    <button
                      onClick={() => setIsMarkdownRendered(false)}
                      className={`px-2 py-0.5 rounded transition ${!isMarkdownRendered ? 'bg-pink-500/25 text-pink-300 font-bold' : 'text-gray-400'}`}
                    >
                      {t.raw}
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-gray-300 transition"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? t.codeCopied : t.copyCode}</span>
              </button>
            </div>

            {/* Content Display */}
            {textLoading ? (
              <div className="p-8 text-center text-xs text-gray-500 animate-pulse">
                파일 텍스트 불러오는 중...
              </div>
            ) : ext === '.md' && isMarkdownRendered ? (
              <div className="p-4 overflow-y-auto text-xs text-gray-200 leading-relaxed space-y-2 select-text font-sans">
                {textContent.split('\n').map((line, idx) => {
                  if (line.startsWith('# ')) return <h1 key={idx} className="text-base font-bold text-pink-400 border-b border-white/10 pb-1">{line.slice(2)}</h1>;
                  if (line.startsWith('## ')) return <h2 key={idx} className="text-sm font-bold text-indigo-400">{line.slice(3)}</h2>;
                  if (line.startsWith('### ')) return <h3 key={idx} className="text-xs font-bold text-cyan-400">{line.slice(4)}</h3>;
                  if (line.startsWith('- ')) return <li key={idx} className="ml-4 list-disc text-gray-300">{line.slice(2)}</li>;
                  if (line.trim() === '') return <div key={idx} className="h-1" />;
                  return <p key={idx} className="text-gray-300">{line}</p>;
                })}
              </div>
            ) : (
              <div className="p-3 overflow-auto font-mono text-[11px] leading-5 text-gray-300 select-text flex">
                {/* Line Numbers */}
                <div className="text-gray-600 pr-3 border-r border-white/10 text-right select-none">
                  {textContent.split('\n').map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
                {/* Code Content */}
                <pre className="pl-3 overflow-x-auto whitespace-pre">
                  <code>{textContent}</code>
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Detailed File Metadata Card */}
        <div className="bg-[#12131D] rounded-2xl border border-white/10 p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="font-bold text-gray-300">파일 정보</span>
            <span className="font-mono text-gray-400 text-[11px] uppercase bg-white/5 px-2 py-0.5 rounded">
              {ext || 'FILE'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-gray-300">
            <div>
              <span className="text-[10px] text-gray-400 block">{t.size}</span>
              <span className="font-mono font-medium">{formatBytes(selectedFile.size)}</span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block">{t.modified}</span>
              <span className="text-[11px] truncate block">
                {selectedFile.mtime ? new Date(selectedFile.mtime).toLocaleString() : '-'}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-[10px] text-gray-400 block">{t.path}</span>
              <span
                className="text-[10px] font-mono text-gray-400 truncate block select-text cursor-pointer hover:text-white"
                onClick={() => navigator.clipboard.writeText(selectedFile.path)}
                title="클릭하여 경로 복사"
              >
                {selectedFile.path}
              </span>
            </div>
          </div>
        </div>

        {/* Hash Integrity Calculator (MD5 / SHA1 / SHA256) */}
        <div className="bg-[#12131D] rounded-2xl border border-white/10 p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-gray-300">
              <Hash className="w-3.5 h-3.5 text-cyan-400" />
              <span>체크섬 해시 검증</span>
            </div>
            <button
              onClick={handleCalculateHash}
              disabled={hashLoading}
              className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-cyan-400 rounded-lg text-[11px] font-medium transition"
            >
              {hashLoading ? '계산 중...' : '해시 산출'}
            </button>
          </div>

          {hashes && (
            <div className="space-y-1.5 pt-1 select-text">
              <div>
                <span className="text-[10px] text-gray-400 block">MD5</span>
                <span className="font-mono text-[10px] text-cyan-300 break-all">{hashes.md5}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block">SHA-256</span>
                <span className="font-mono text-[10px] text-cyan-300 break-all">{hashes.sha256}</span>
              </div>
            </div>
          )}
        </div>

        {/* Irreversible File Shredder */}
        <button
          onClick={handleShred}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 hover:text-rose-200 text-xs font-semibold transition"
        >
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <span>{t.shredFile}</span>
        </button>
      </div>
    </div>
  );
};

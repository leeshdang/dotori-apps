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

import React from 'react';
import {
  MousePointer,
  Crop,
  Pen,
  Highlighter,
  Minus,
  MoveRight,
  Square,
  Circle,
  Type,
  Grid,
  Droplets,
  ListOrdered,
  Stamp,
  Undo2,
  Redo2,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Sliders,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { ToolType, Language } from '../types';
import { translations } from '../i18n/translations';

interface ToolbarProps {
  lang: Language;
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  color: string;
  onChangeColor: (color: string) => void;
  strokeWidth: number;
  onChangeStrokeWidth: (width: number) => void;
  fillColor: string | undefined;
  onToggleFill: () => void;
  stepNumber: number;
  onChangeStepNumber: (step: number) => void;
  stampIcon: string;
  onSelectStamp: (stamp: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onFlipH: () => void;
  onFlipV: () => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
}

const PALETTE_COLORS = [
  '#ef4444', // Red
  '#ec4899', // Pink
  '#f97316', // Orange
  '#eab308', // Yellow
  '#10b981', // Green
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#ffffff', // White
  '#000000', // Black
];

const STROKE_WIDTHS = [2, 4, 8, 14, 22];

export const Toolbar: React.FC<ToolbarProps> = ({
  lang,
  activeTool,
  onSelectTool,
  color,
  onChangeColor,
  strokeWidth,
  onChangeStrokeWidth,
  fillColor,
  onToggleFill,
  stepNumber,
  onChangeStepNumber,
  stampIcon,
  onSelectStamp,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onRotateLeft,
  onRotateRight,
  onFlipH,
  onFlipV,
  showFilters,
  onToggleFilters,
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomFit,
}) => {
  const t = translations[lang] || translations.ko;

  const tools: { type: ToolType; label: string; icon: React.ReactNode }[] = [
    { type: 'select', label: t.selectTool, icon: <MousePointer className="w-4 h-4" /> },
    { type: 'crop', label: t.cropTool, icon: <Crop className="w-4 h-4" /> },
    { type: 'pen', label: t.penTool, icon: <Pen className="w-4 h-4" /> },
    { type: 'highlighter', label: t.highlighterTool, icon: <Highlighter className="w-4 h-4" /> },
    { type: 'line', label: t.lineTool, icon: <Minus className="w-4 h-4" /> },
    { type: 'arrow', label: t.arrowTool, icon: <MoveRight className="w-4 h-4" /> },
    { type: 'rect', label: t.rectTool, icon: <Square className="w-4 h-4" /> },
    { type: 'circle', label: t.circleTool, icon: <Circle className="w-4 h-4" /> },
    { type: 'text', label: t.textTool, icon: <Type className="w-4 h-4" /> },
    { type: 'mosaic', label: t.mosaicTool, icon: <Grid className="w-4 h-4" /> },
    { type: 'blur', label: t.blurTool, icon: <Droplets className="w-4 h-4" /> },
    { type: 'step', label: t.stepBadgeTool, icon: <ListOrdered className="w-4 h-4" /> },
    { type: 'stamp', label: t.stampTool, icon: <Stamp className="w-4 h-4" /> },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#12131D]/90 backdrop-blur-xl border-b border-white/10 z-30 select-none">
      {/* 1. Main Annotation Toolset */}
      <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar py-0.5">
        {tools.map((tool) => {
          const isActive = activeTool === tool.type;
          return (
            <button
              key={tool.type}
              onClick={() => onSelectTool(tool.type)}
              className={`p-2 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white font-bold shadow-md shadow-pink-500/20'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white'
              }`}
              title={tool.label}
            >
              {tool.icon}
              <span className="hidden xl:inline text-[11px]">{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Color Palette & Stroke Controls */}
      <div className="flex items-center gap-2">
        {/* Colors Palette */}
        <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl border border-white/5">
          {PALETTE_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => onChangeColor(c)}
              className={`w-5 h-5 rounded-full transition cursor-pointer relative ${
                color === c ? 'scale-125 ring-2 ring-pink-500 shadow-md' : 'hover:scale-110 opacity-80 hover:opacity-100'
              }`}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
        </div>

        {/* Stroke Width Selector */}
        <div className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded-xl border border-white/5">
          {STROKE_WIDTHS.map((sw) => (
            <button
              key={sw}
              onClick={() => onChangeStrokeWidth(sw)}
              className={`w-6 h-6 rounded-lg flex items-center justify-center transition cursor-pointer ${
                strokeWidth === sw ? 'bg-white/20 text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title={`${sw}px`}
            >
              <span
                className="rounded-full bg-current"
                style={{ width: `${Math.max(3, sw)}px`, height: `${Math.max(3, sw)}px` }}
              />
            </button>
          ))}
        </div>

        {/* Fill Toggle for Rect / Circle */}
        {(activeTool === 'rect' || activeTool === 'circle') && (
          <button
            onClick={onToggleFill}
            className={`px-2 py-1 rounded-xl text-[11px] font-medium border transition cursor-pointer ${
              fillColor
                ? 'bg-pink-500/20 text-pink-300 border-pink-500/40'
                : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
            }`}
          >
            {fillColor ? '채우기 ON' : '채우기 OFF'}
          </button>
        )}

        {/* Step Marker Number Input */}
        {activeTool === 'step' && (
          <div className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded-xl border border-white/5 text-xs">
            <span className="text-gray-400">번호:</span>
            <input
              type="number"
              min={1}
              max={99}
              value={stepNumber}
              onChange={(e) => onChangeStepNumber(parseInt(e.target.value) || 1)}
              className="w-10 px-1 py-0.5 rounded bg-white/10 text-center font-bold text-white border border-white/10"
            />
          </div>
        )}

        {/* Stamp Choice */}
        {activeTool === 'stamp' && (
          <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl border border-white/5 text-xs">
            {['check', 'cross', 'star', 'heart', 'alert'].map((st) => (
              <button
                key={st}
                onClick={() => onSelectStamp(st)}
                className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold transition cursor-pointer ${
                  stampIcon === st ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Transforms, History & View Controls */}
      <div className="flex items-center gap-1">
        {/* Undo / Redo */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className={`p-2 rounded-xl transition cursor-pointer ${
            canUndo ? 'bg-white/5 hover:bg-white/10 text-gray-200' : 'text-gray-600 cursor-not-allowed'
          }`}
          title={t.undo}
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <button
          onClick={onRedo}
          disabled={!canRedo}
          className={`p-2 rounded-xl transition cursor-pointer ${
            canRedo ? 'bg-white/5 hover:bg-white/10 text-gray-200' : 'text-gray-600 cursor-not-allowed'
          }`}
          title={t.redo}
        >
          <Redo2 className="w-4 h-4" />
        </button>

        {/* Reset */}
        <button
          onClick={onReset}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-rose-400 transition cursor-pointer"
          title={t.reset}
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-white/10 mx-0.5" />

        {/* Rotate Left / Right */}
        <button
          onClick={onRotateLeft}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
          title={t.rotateLeft}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={onRotateRight}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
          title={t.rotateRight}
        >
          <RotateCw className="w-4 h-4" />
        </button>

        {/* Flip H / Flip V */}
        <button
          onClick={onFlipH}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
          title={t.flipH}
        >
          <FlipHorizontal className="w-4 h-4" />
        </button>
        <button
          onClick={onFlipV}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
          title={t.flipV}
        >
          <FlipVertical className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-white/10 mx-0.5" />

        {/* Filters Toggle */}
        <button
          onClick={onToggleFilters}
          className={`p-2 rounded-xl border text-xs transition cursor-pointer flex items-center gap-1 ${
            showFilters
              ? 'bg-pink-500/20 text-pink-300 border-pink-500/40'
              : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
          }`}
          title={t.filters}
        >
          <Sliders className="w-4 h-4" />
          <span className="hidden md:inline text-[11px] font-medium">{t.filters}</span>
        </button>

        <div className="w-px h-5 bg-white/10 mx-0.5" />

        {/* Zoom Controls */}
        <button
          onClick={onZoomOut}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
          title={t.zoomOut}
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="text-[11px] font-mono text-gray-300 px-1 min-w-[42px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={onZoomIn}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
          title={t.zoomIn}
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onZoomFit}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
          title={t.zoomFit}
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

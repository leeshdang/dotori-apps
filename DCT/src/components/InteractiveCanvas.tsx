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

import React, { useRef, useEffect, useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import {
  ToolType,
  EditorShape,
  ImageAdjustment,
  TransformState,
  Point,
  Rect,
} from '../types';
import { renderBaseImage, renderShape } from '../utils/editorEngine';

export interface InteractiveCanvasHandle {
  getFinalCanvas: () => HTMLCanvasElement | null;
}

interface InteractiveCanvasProps {
  imageSrc: string | null;
  imageWidth: number;
  imageHeight: number;
  shapes: EditorShape[];
  onAddShape: (shape: EditorShape) => void;
  activeTool: ToolType;
  color: string;
  strokeWidth: number;
  fillColor?: string;
  stepNumber: number;
  onIncrementStep: () => void;
  stampIcon: string;
  adjustments: ImageAdjustment;
  transforms: TransformState;
  zoom: number;
  onZoomChange: (newZoom: number) => void;
  onApplyCrop: (croppedDataUrl: string, width: number, height: number) => void;
  onCancelCrop: () => void;
}

export const InteractiveCanvas = forwardRef<InteractiveCanvasHandle, InteractiveCanvasProps>(
  (
    {
      imageSrc,
      imageWidth,
      imageHeight,
      shapes,
      onAddShape,
      activeTool,
      color,
      strokeWidth,
      fillColor,
      stepNumber,
      onIncrementStep,
      stampIcon,
      adjustments,
      transforms,
      zoom,
      onZoomChange,
      onApplyCrop,
      onCancelCrop,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const baseImgRef = useRef<HTMLImageElement | null>(null);

    // Viewport panning state
    const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

    // Drawing state
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
    const [currentRect, setCurrentRect] = useState<Rect | null>(null);

    // Text editing state
    const [textInput, setTextInput] = useState<{ x: number; y: number; text: string } | null>(null);

    // Crop box state on canvas
    const [cropRect, setCropRect] = useState<Rect | null>(null);

    // Load base image element
    useEffect(() => {
      if (!imageSrc) {
        baseImgRef.current = null;
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        baseImgRef.current = img;
        drawCanvas();
      };
      img.src = imageSrc;
    }, [imageSrc]);

    // Calculate canvas dimensions considering 90/270 rotation
    const isSwapped = transforms.rotation === 90 || transforms.rotation === 270;
    const canvasW = isSwapped ? imageHeight : imageWidth;
    const canvasH = isSwapped ? imageWidth : imageHeight;

    // Redraw canvas whenever shapes, transforms, adjustments change
    const drawCanvas = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas || !baseImgRef.current) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = canvasW;
      canvas.height = canvasH;

      ctx.clearRect(0, 0, canvasW, canvasH);

      // 1. Draw base image with filters and transforms
      renderBaseImage(ctx, baseImgRef.current, transforms, adjustments);

      // 2. Draw existing confirmed shapes
      for (const shape of shapes) {
        renderShape(ctx, shape);
      }

      // 3. Draw active in-progress shape
      if (isDrawing) {
        if ((activeTool === 'pen' || activeTool === 'highlighter') && currentPoints.length > 0) {
          renderShape(ctx, {
            id: 'preview',
            type: activeTool,
            points: currentPoints,
            color,
            strokeWidth,
          });
        } else if ((activeTool === 'line' || activeTool === 'arrow') && currentPoints.length === 2) {
          renderShape(ctx, {
            id: 'preview',
            type: activeTool,
            points: currentPoints,
            color,
            strokeWidth,
          });
        } else if (
          (activeTool === 'rect' ||
            activeTool === 'circle' ||
            activeTool === 'mosaic' ||
            activeTool === 'blur') &&
          currentRect
        ) {
          renderShape(ctx, {
            id: 'preview',
            type: activeTool,
            rect: currentRect,
            color,
            strokeWidth,
            fillColor,
            pixelSize: 14,
            blurRadius: 10,
          });
        }
      }
    }, [
      canvasW,
      canvasH,
      shapes,
      transforms,
      adjustments,
      isDrawing,
      activeTool,
      currentPoints,
      currentRect,
      color,
      strokeWidth,
      fillColor,
    ]);

    useEffect(() => {
      drawCanvas();
    }, [drawCanvas]);

    // Expose final rendered canvas for copying/saving
    useImperativeHandle(ref, () => ({
      getFinalCanvas: () => {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        // Create an offscreen clone to ensure complete resolution
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = canvas.width;
        exportCanvas.height = canvas.height;
        const ctx = exportCanvas.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(canvas, 0, 0);
        return exportCanvas;
      },
    }));

    // Convert mouse event coordinates to internal canvas pixel coordinates
    const getCanvasPoint = (e: React.MouseEvent): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;

      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      return {
        x: Math.round(clientX * scaleX),
        y: Math.round(clientY * scaleY),
      };
    };

    // Mouse Down Handler
    const handleMouseDown = (e: React.MouseEvent) => {
      // Middle click or Space+Click or activeTool === 'select' with drag -> Pan
      if (e.button === 1 || e.altKey || (e.button === 0 && activeTool === 'select')) {
        setIsPanning(true);
        setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        return;
      }

      if (e.button !== 0) return;
      const pt = getCanvasPoint(e);
      if (!pt) return;

      if (activeTool === 'step') {
        // Place step number badge immediately
        onAddShape({
          id: `step-${Date.now()}`,
          type: 'step',
          points: [pt],
          color,
          strokeWidth: 2,
          stepNumber,
        });
        onIncrementStep();
        return;
      }

      if (activeTool === 'stamp') {
        // Place stamp icon immediately
        onAddShape({
          id: `stamp-${Date.now()}`,
          type: 'stamp',
          points: [pt],
          color,
          strokeWidth: 3,
          stampIcon,
        });
        return;
      }

      if (activeTool === 'text') {
        // Open text input popup at clicked point
        setTextInput({ x: pt.x, y: pt.y, text: '' });
        return;
      }

      if (activeTool === 'crop') {
        setIsDrawing(true);
        setCurrentPoints([pt]);
        setCropRect({ x: pt.x, y: pt.y, width: 0, height: 0 });
        return;
      }

      // Drawing shapes
      setIsDrawing(true);
      setCurrentPoints([pt]);
      setCurrentRect({ x: pt.x, y: pt.y, width: 0, height: 0 });
    };

    // Mouse Move Handler
    const handleMouseMove = (e: React.MouseEvent) => {
      if (isPanning) {
        setPan({
          x: e.clientX - panStart.x,
          y: e.clientY - panStart.y,
        });
        return;
      }

      if (!isDrawing) return;
      const pt = getCanvasPoint(e);
      if (!pt) return;

      if (activeTool === 'pen' || activeTool === 'highlighter') {
        setCurrentPoints((prev) => [...prev, pt]);
      } else if (activeTool === 'line' || activeTool === 'arrow') {
        setCurrentPoints((prev) => [prev[0], pt]);
      } else if (
        activeTool === 'rect' ||
        activeTool === 'circle' ||
        activeTool === 'mosaic' ||
        activeTool === 'blur'
      ) {
        if (currentPoints[0]) {
          const x = Math.min(currentPoints[0].x, pt.x);
          const y = Math.min(currentPoints[0].y, pt.y);
          const width = Math.abs(pt.x - currentPoints[0].x);
          const height = Math.abs(pt.y - currentPoints[0].y);
          setCurrentRect({ x, y, width, height });
        }
      } else if (activeTool === 'crop') {
        if (currentPoints[0]) {
          const x = Math.min(currentPoints[0].x, pt.x);
          const y = Math.min(currentPoints[0].y, pt.y);
          const width = Math.abs(pt.x - currentPoints[0].x);
          const height = Math.abs(pt.y - currentPoints[0].y);
          setCropRect({ x, y, width, height });
        }
      }
    };

    // Mouse Up Handler
    const handleMouseUp = () => {
      if (isPanning) {
        setIsPanning(false);
        return;
      }

      if (!isDrawing) return;
      setIsDrawing(false);

      if (activeTool === 'crop') {
        // Keep cropRect visible until confirmed or cancelled
        return;
      }

      if ((activeTool === 'pen' || activeTool === 'highlighter') && currentPoints.length > 1) {
        onAddShape({
          id: `shape-${Date.now()}`,
          type: activeTool,
          points: currentPoints,
          color,
          strokeWidth,
        });
      } else if ((activeTool === 'line' || activeTool === 'arrow') && currentPoints.length === 2) {
        onAddShape({
          id: `shape-${Date.now()}`,
          type: activeTool,
          points: currentPoints,
          color,
          strokeWidth,
        });
      } else if (
        (activeTool === 'rect' ||
          activeTool === 'circle' ||
          activeTool === 'mosaic' ||
          activeTool === 'blur') &&
        currentRect &&
        currentRect.width > 2 &&
        currentRect.height > 2
      ) {
        onAddShape({
          id: `shape-${Date.now()}`,
          type: activeTool,
          rect: currentRect,
          color,
          strokeWidth,
          fillColor,
          pixelSize: 14,
          blurRadius: 10,
        });
      }

      setCurrentPoints([]);
      setCurrentRect(null);
    };

    // Wheel Zoom handler
    const handleWheel = (e: React.WheelEvent) => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      const newZoom = Math.min(5.0, Math.max(0.25, zoom * zoomFactor));
      onZoomChange(newZoom);
    };

    // Submit Text Annotation
    const handleTextSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!textInput || !textInput.text.trim()) {
        setTextInput(null);
        return;
      }

      onAddShape({
        id: `text-${Date.now()}`,
        type: 'text',
        rect: { x: textInput.x, y: textInput.y, width: 200, height: 40 },
        text: textInput.text.trim(),
        color,
        strokeWidth: 2,
        fontSize: Math.max(16, strokeWidth * 5),
      });

      setTextInput(null);
    };

    // Confirm Crop Execution
    const executeApplyCrop = () => {
      if (!cropRect || cropRect.width < 10 || cropRect.height < 10) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const cropCanvas = document.createElement('canvas');
      cropCanvas.width = cropRect.width;
      cropCanvas.height = cropRect.height;
      const ctx = cropCanvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(
        canvas,
        cropRect.x,
        cropRect.y,
        cropRect.width,
        cropRect.height,
        0,
        0,
        cropRect.width,
        cropRect.height
      );

      onApplyCrop(cropCanvas.toDataURL('image/png'), cropRect.width, cropRect.height);
      setCropRect(null);
    };

    return (
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className={`relative w-full h-full flex items-center justify-center overflow-hidden checkerboard-pattern select-none ${
          isPanning ? 'cursor-grab active:cursor-grabbing' : activeTool === 'select' ? 'cursor-default' : 'cursor-crosshair'
        }`}
      >
        {/* Transform / Zoom Container */}
        <div
          className="relative transition-transform duration-75 origin-center shadow-2xl"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <canvas
            ref={canvasRef}
            className="block rounded-lg shadow-2xl border border-white/10"
            style={{
              width: `${canvasW}px`,
              height: `${canvasH}px`,
            }}
          />

          {/* Interactive Crop Box Overlay */}
          {activeTool === 'crop' && cropRect && cropRect.width > 0 && cropRect.height > 0 && (
            <div
              className="absolute border-2 border-dashed border-pink-400 bg-pink-500/10 shadow-[0_0_15px_rgba(236,72,153,0.4)] pointer-events-none"
              style={{
                left: `${cropRect.x}px`,
                top: `${cropRect.y}px`,
                width: `${cropRect.width}px`,
                height: `${cropRect.height}px`,
              }}
            >
              {/* Dimensions Badge */}
              <div className="absolute -top-7 left-0 px-2 py-0.5 rounded bg-black/85 border border-white/20 text-[10px] font-mono font-bold text-white shadow">
                {Math.round(cropRect.width)} × {Math.round(cropRect.height)} px
              </div>

              {/* Action Buttons Under Crop Area */}
              <div 
                onMouseDown={(e) => e.stopPropagation()}
                onMouseUp={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2 right-2 flex items-center gap-1.5 pointer-events-auto"
              >
                <button
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    executeApplyCrop();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  자르기 적용
                </button>
                <button
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCropRect(null);
                    onCancelCrop();
                  }}
                  className="px-2 py-1 rounded-lg bg-black/70 hover:bg-black/90 text-gray-300 text-xs font-semibold cursor-pointer"
                >
                  취소
                </button>
              </div>
            </div>
          )}

          {/* Text Input Modal / Popover on Canvas */}
          {textInput && (
            <div
              className="absolute z-50 p-2 rounded-2xl bg-[#12131D]/95 border border-white/20 shadow-2xl backdrop-blur-xl"
              style={{
                left: `${textInput.x}px`,
                top: `${textInput.y}px`,
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  placeholder="텍스트 입력 후 Enter"
                  value={textInput.text}
                  onChange={(e) => setTextInput({ ...textInput, text: e.target.value })}
                  className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-white text-sm outline-none focus:ring-2 focus:ring-pink-500 min-w-[200px]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold cursor-pointer"
                >
                  완료
                </button>
                <button
                  type="button"
                  onClick={() => setTextInput(null)}
                  className="p-1.5 rounded-xl bg-white/10 text-gray-400 hover:text-white text-xs cursor-pointer"
                >
                  ✕
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }
);

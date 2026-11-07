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

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Video,
  Circle,
  Square,
  RefreshCw,
  Camera,
  CheckCircle,
} from 'lucide-react';
import { VideoClip } from '../types';

interface QuickRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecordedClip: (clip: VideoClip) => void;
}

export const QuickRecordModal: React.FC<QuickRecordModalProps> = ({
  isOpen,
  onClose,
  onRecordedClip,
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }
    startCamera();
    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 720 }, height: { ideal: 1280 } },
        audio: true,
      });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (err: any) {
      setCameraError('카메라 또는 마이크 권한을 허용해주세요.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setRecordSec(0);
    setCountdown(null);
  };

  const handleStartCountdown = () => {
    setCountdown(3);
    const countInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(countInterval);
          startActualRecording();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startActualRecording = () => {
    if (!stream) return;
    recordedChunksRef.current = [];
    const mr = new MediaRecorder(stream);
    mediaRecorderRef.current = mr;

    mr.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunksRef.current.push(e.data);
    };

    mr.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const duration = Math.max(1, recordSec);

      const newClip: VideoClip = {
        id: `recorded_${Date.now()}`,
        name: `즉석 촬영 (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
        url,
        duration,
        trimStart: 0,
        trimEnd: duration,
        speed: 1.0,
        volume: 1.0,
        rotation: 0,
        flipH: facingMode === 'user',
        flipV: false,
        filters: {
          brightness: 100,
          contrast: 100,
          saturation: 100,
          blur: 0,
          warmth: 0,
          exposure: 0,
        },
        effect: 'none',
        chromaKey: {
          enabled: false,
          color: '#00ff00',
          similarity: 45,
          smoothness: 20,
          bgType: 'color',
          bgColor: '#1e1b4b',
          bgGradient: '',
        },
      };

      onRecordedClip(newClip);
      stopCamera();
      onClose();
    };

    mr.start();
    setIsRecording(true);
    setRecordSec(0);

    timerRef.current = setInterval(() => {
      setRecordSec((p) => p + 1);
    }, 1000);
  };

  const handleStopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm sm:max-w-md bg-[#141420] border border-white/15 rounded-3xl p-5 shadow-2xl text-gray-200 flex flex-col items-center">
        {/* Close Button */}
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 z-20"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-base font-black text-white mb-1 flex items-center gap-2">
          <Camera className="w-4 h-4 text-rose-400" />
          <span>즉석 모바일/웹캠 숏폼 촬영</span>
        </h3>
        <p className="text-xs text-gray-400 mb-3 text-center">
          빠르게 촬영하고 DVE 타임라인으로 바로 가져와 편집하세요.
        </p>

        {cameraError ? (
          <div className="w-full h-80 rounded-2xl bg-white/5 border border-dashed border-white/15 flex flex-col items-center justify-center p-6 text-center text-xs text-rose-400">
            <p className="font-bold mb-2">{cameraError}</p>
            <button
              onClick={startCamera}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium"
            >
              다시 시도
            </button>
          </div>
        ) : (
          <div className="relative w-full aspect-[9/16] max-h-[60vh] bg-black rounded-2xl overflow-hidden border border-white/10 shadow-inner flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
            />

            {/* Countdown Overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-7xl font-black text-pink-400 animate-ping">
                {countdown}
              </div>
            )}

            {/* Recording Indicator */}
            {isRecording && (
              <div className="absolute top-4 left-4 px-3 py-1 bg-rose-600/90 text-white text-xs font-mono font-bold rounded-full flex items-center gap-1.5 shadow-lg animate-pulse">
                <div className="w-2 h-2 rounded-full bg-white" />
                <span>REC {recordSec}s</span>
              </div>
            )}
          </div>
        )}

        {/* Camera Controls */}
        <div className="flex items-center justify-center gap-6 mt-4 w-full">
          {/* Flip camera */}
          <button
            onClick={() => setFacingMode((p) => (p === 'user' ? 'environment' : 'user'))}
            className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-gray-200 transition"
            title="전면/후면 카메라 전환"
          >
            <RefreshCw className="w-5 h-5" />
          </button>

          {/* Record Button */}
          {isRecording ? (
            <button
              onClick={handleStopRecording}
              className="p-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-xl shadow-rose-500/50 transition active:scale-95 animate-pulse"
              title="촬영 완료"
            >
              <Square className="w-7 h-7 fill-current" />
            </button>
          ) : (
            <button
              onClick={handleStartCountdown}
              disabled={countdown !== null || !stream}
              className="p-4 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-xl shadow-rose-500/50 transition active:scale-95"
              title="촬영 시작 (3초 타이머)"
            >
              <Circle className="w-7 h-7 fill-current" />
            </button>
          )}

          <div className="w-11" />
        </div>
      </div>
    </div>
  );
};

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
  ShieldCheck,
  Scale,
  Lock,
  Cpu,
  FileText,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Check,
} from 'lucide-react';

import { Language, translations } from '../i18n/translations';

interface LegalNoticeProps {
  onClose?: () => void;
  isModal?: boolean;
  isFirstLaunch?: boolean;
  onAgree?: () => void;
  currentLang?: Language;
  onSelectLang?: (lang: Language) => void;
}

export const LegalNoticeModal: React.FC<LegalNoticeProps> = ({
  onClose,
  isModal = false,
  isFirstLaunch = false,
  onAgree,
  currentLang = 'ko',
  onSelectLang,
}) => {
  const [agreed, setAgreed] = useState(false);
  const t = translations[currentLang] || translations.ko;

  const handleAgreeAndContinue = () => {
    localStorage.setItem('dotori_terms_agreed', 'true');
    if (onAgree) onAgree();
    if (onClose) onClose();
  };

  return (
    <div
      className={
        isModal
          ? 'fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto'
          : 'p-4 sm:p-6 max-w-4xl mx-auto'
      }
    >
      <div
        className={`relative w-full rounded-3xl glass-panel border border-emerald-500/30 p-6 sm:p-8 flex flex-col gap-6 text-gray-200 shadow-2xl ${
          isModal ? 'max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar' : ''
        }`}
      >
        {/* First Launch Language Selector per dotori-basic-rule_instruction.md */}
        {isFirstLaunch && onSelectLang && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-xs font-semibold text-gray-300">
              🌐 언어 선택 (Language / 言語 / 语言):
            </span>
            <div className="flex items-center gap-1.5">
              {(['ko', 'en', 'ja', 'zh'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => onSelectLang(lang)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                    currentLang === lang
                      ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-md shadow-pink-500/25'
                      : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {lang === 'ko' ? '한국어' : lang === 'en' ? 'English' : lang === 'ja' ? '日本語' : '中文'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <span>Dotori Screen Recorder {t.termsTitle}</span>
                {isFirstLaunch && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500 text-white animate-pulse">
                    최초 실행 안내
                  </span>
                )}
              </h2>
              <p className="text-xs text-gray-400 font-medium mt-0.5">
                표준 웹 규격 기반 오픈소스 라이선스, 저작권 준수 및 로컬 프라이버시 정책
              </p>
            </div>
          </div>
          {isModal && onClose && !isFirstLaunch && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* 1. Standards & Codecs Notice */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
            <Cpu className="w-4 h-4" />
            <span>1. 표준 오픈 규격 및 자체 구현 안내 (Open Standards & Codecs)</span>
          </div>
          <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">GIF LZW 알고리즘 특허 만료:</strong> GIF 포맷의 핵심인
                Unisys LZW 특허(미국 특허 4,558,302)는 2003년 6월 20일 만료되었으며, 일본 및 전 세계
                특허는 2004년에 전면 만료되어 현재 완전히 퍼블릭 도메인(Public Domain) 상태입니다.
                DSR의 GIF 인코더는 자체 순수 TypeScript 코드로 구현되어 어떠한 라이선스료나 특허 분쟁도 발생하지 않습니다.
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">표준 W3C 규격 및 디바이스 네이티브 코덱:</strong>{' '}
                DSR은 독자적인 사설 압축기를 탑재하지 않고, W3C 공식 표준인 Media Capture and Streams,
                Screen Capture API 및 안드로이드/브라우저 하드웨어 내장 미디어 코덱만을 호출하여
                소프트웨어 특허 침해 소지를 원천적으로 차단하였습니다.
              </div>
            </div>
          </div>
        </div>

        {/* 2. Open-Source Licensing Compliance */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
            <Scale className="w-4 h-4" />
            <span>2. 오픈소스 라이선스 완전 준수 (Permissive License Only)</span>
          </div>
          <div className="text-xs text-gray-300 leading-relaxed space-y-2">
            <p>
              DSR 개발에 사용된 모든 외부 종속성 패키지는 상업적/비상업적 무료 이용 및 수정, 재배포가 자유로운
              <span className="text-indigo-300 font-bold"> MIT 및 Apache 2.0 라이선스</span> 소프트웨어만을 엄격히 채택하였습니다.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-gray-400">
              <li>React 19 & React DOM (MIT License)</li>
              <li>Lucide Icons (ISC / MIT License)</li>
              <li>Capacitor Core & Android (MIT License)</li>
              <li>Tailwind CSS (MIT License)</li>
              <li>Canvas Confetti (ISC License)</li>
            </ul>
            <p className="text-[11px] text-emerald-400 font-semibold">
              ※ 소스코드 공개 의무를 부과하는 GPL/AGPL 카피레프트 라이브러리는 일절 포함되지 않았습니다.
            </p>
          </div>
        </div>

        {/* 3. Privacy & Local Only Execution */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
            <Lock className="w-4 h-4" />
            <span>3. 100% 기기 로컬 처리 & 개인정보 무단 수집 제로</span>
          </div>
          <div className="text-xs text-gray-300 leading-relaxed">
            <p>
              DSR의 모든 화면 캡처, 오디오 믹싱, 웹캠 PIP, 크로마키 합성, 움짤 인코딩 및 파일 저장은
              <strong className="text-white"> 사용자의 스마트폰/컴퓨터 로컬 메모리</strong>에서만 작동합니다.
            </p>
            <p className="mt-1.5 text-gray-400">
              외부 서버로 화면이나 영상, 사용자 데이터가 전송되거나 원격 수집되는 일은 일절 발생하지 않습니다.
            </p>
          </div>
        </div>

        {/* 4. Copyright Law Guidance */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>4. 저작권 준수 가이드 및 사용자 콘텐츠 소유권</span>
          </div>
          <div className="text-xs text-gray-300 leading-relaxed space-y-1.5">
            <p>
              • DSR을 통해 생성된 모든 녹화물 및 GIF 파일의 저작권과 소유권은 전적으로
              <strong className="text-white"> 사용자 본인</strong>에게 귀속됩니다.
            </p>
            <p className="text-gray-400">
              • 저작권법 제30조(사적이용을 위한 복제)에 따라, 공표된 저작물을 영리를 목적으로 하지 아니하고
              개인적으로 이용하거나 가정 및 이에 준하는 한정된 범위 안에서 이용하는 경우 복제할 수 있습니다.
              타인의 저작권을 침해하는 무단 배포 및 상업적 무단 도용은 관련 법률에 저촉될 수 있습니다.
            </p>
          </div>
        </div>

        {/* Action Button Section */}
        {isFirstLaunch ? (
          <div className="flex flex-col gap-3 pt-2 border-t border-white/10">
            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 rounded text-pink-500 focus:ring-pink-500 bg-white/10 border-white/20"
              />
              <span>위 이용 약관 및 저작권 준수 고지 사항을 모두 확인하였으며 이에 동의합니다.</span>
            </label>
            <button
              onClick={handleAgreeAndContinue}
              disabled={!agreed}
              className={`w-full py-3.5 rounded-2xl text-sm font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                agreed
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25 hover:opacity-95'
                  : 'bg-white/10 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>동의하고 DSR 시작하기</span>
            </button>
          </div>
        ) : (
          isModal && onClose && (
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 transition cursor-pointer"
            >
              확인 및 닫기
            </button>
          )
        )}
      </div>
    </div>
  );
};

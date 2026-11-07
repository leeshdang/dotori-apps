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
import { ShieldCheck, Check, Cpu, Scale, Lock, AlertCircle, X } from 'lucide-react';
import { translations } from '../i18n/translations';
import { Language } from '../types';

interface LegalNoticeModalProps {
  lang: Language;
  isFirstLaunch: boolean;
  onAgree: () => void;
  onClose?: () => void;
}

export const LegalNoticeModal: React.FC<LegalNoticeModalProps> = ({
  lang,
  isFirstLaunch,
  onAgree,
  onClose,
}) => {
  const [agreed, setAgreed] = useState(false);
  const t = translations[lang] || translations.ko;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#12131D] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-5 text-gray-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 via-indigo-600 to-purple-500 p-0.5 shadow-md flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Dotori Capture (DCT) {t.termsTitle}
                </h2>
                {isFirstLaunch && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500 text-white animate-pulse">
                    최초 실행 확인
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 font-medium mt-0.5">
                안전한 로컬 스크린 캡처, 개인정보 수집 제로 및 오픈소스 라이선스 정책
              </p>
            </div>
          </div>
          {!isFirstLaunch && onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* 1. 개인정보 완전 미수집 원칙 (Strict Zero Data Collection) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
            <Lock className="w-4 h-4" />
            <span>1. 개인정보 및 이용 데이터 완전 미수집 원칙 (100% 로컬 프라이버시)</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 서버로 전송하지 않습니다.
            화면 캡처, 이미지 편집, 클립보드 복사 및 저장의 모든 작업은 전적으로 <strong className="text-white">사용자 기기 내부(로컬 메모리)</strong>에서만 동작합니다.
            파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 광고/스폰서 유도 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.
          </p>
        </div>

        {/* 2. 안전한 표준 규격 & 권한 정책 */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
            <Cpu className="w-4 h-4" />
            <span>2. 표준 W3C Screen Capture API 및 최소 권한 원칙</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            본 앱은 W3C 공식 표준인 <span className="text-indigo-300 font-semibold">Screen Capture API</span> 및 운영체제 네이티브 클립보드 API를 활용하여 캡처를 수행합니다.
            앱 사용 과정에서 요구되는 화면 접근 및 클립보드 접근은 캡처와 복사 기능 수행을 위한 최소한의 권한만을 사용합니다.
          </p>
        </div>

        {/* 3. 오픈소스 라이선스 완전 준수 */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <Scale className="w-4 h-4" />
            <span>3. 오픈소스 라이선스 완전 준수 (Permissive Licenses Only)</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            DCT 개발에 적용된 모든 서드파티 라이브러리(React 19, Lucide, Tailwind CSS, jsPDF 등)는 상업적/비상업적 이용과 수정, 배포가 자유로운 <span className="text-emerald-300 font-semibold">MIT 및 Apache 2.0 라이선스</span> 소프트웨어만을 엄격히 채택하였습니다.
            소스코드 공개 의무를 부과하는 카피레프트 라이선스는 일절 포함되지 않았습니다.
          </p>
        </div>

        {/* 4. 저작권 준수 및 사용자 책임 */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#11131e] border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>4. 저작권 준수 및 사용자 콘텐츠 권리</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            • 본 앱을 통해 생성/편집된 모든 캡처 이미지의 저작권과 소유권은 전적으로 <strong className="text-white">사용자 본인</strong>에게 귀속됩니다.<br />
            • 타인의 저작물 또는 보호 대상 자료를 무단 캡처하여 배포하거나 상업적으로 도용하는 행위는 관련 법령에 의해 엄격히 금지되며, 앱 제작자는 사용자의 오용으로 인한 법적 문제 및 분쟁에 대해 책임을 지지 않습니다.
          </p>
        </div>

        {/* Action Buttons */}
        {isFirstLaunch ? (
          <div className="flex flex-col gap-3 pt-3 border-t border-white/10">
            <label className="flex items-center gap-2.5 text-xs text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 rounded text-pink-500 focus:ring-pink-500 bg-white/10 border-white/20 cursor-pointer"
              />
              <span>위 이용 약관, 저작권 준수 및 개인정보 미수집 정책을 모두 확인하였으며 이에 동의합니다.</span>
            </label>
            <button
              onClick={onAgree}
              disabled={!agreed}
              className={`w-full py-3.5 rounded-2xl text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                agreed
                  ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/25 hover:opacity-95'
                  : 'bg-white/10 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{t.agreeAndStart}</span>
            </button>
          </div>
        ) : (
          <div className="pt-2 border-t border-white/10">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 transition cursor-pointer"
            >
              확인 및 닫기
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

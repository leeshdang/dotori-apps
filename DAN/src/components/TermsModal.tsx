import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Language, Theme } from '../types';
import { translations } from '../i18n/translations';

interface TermsModalProps {
  theme: Theme;
  isOpen: boolean;
  isFirstLaunch: boolean;
  onAgree: () => void;
  onClose: () => void;
  lang: Language;
}

export const TermsModal: React.FC<TermsModalProps> = ({
  theme,
  isOpen,
  isFirstLaunch,
  onAgree,
  onClose,
  lang,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[85vh] transition-colors duration-150 ${
          isLight
            ? 'bg-white border border-slate-200 text-slate-800 shadow-slate-300/50'
            : 'bg-[#12131D] border border-white/15 text-gray-200'
        }`}
      >
        {!isFirstLaunch && (
          <button
            onClick={onClose}
            className={`absolute top-5 right-5 p-2 rounded-xl transition cursor-pointer ${
              isLight
                ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-pink-500/20 to-indigo-500/20 border border-pink-500/30">
            <ShieldCheck className="w-6 h-6 text-pink-500" />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {t.termsTitle}
            </h2>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              Dotori Tools Ecosystem Privacy, Attribution &amp; Licenses
            </p>
          </div>
        </div>

        <div
          className={`flex-1 overflow-y-auto pr-2 space-y-4 text-xs sm:text-sm leading-relaxed border rounded-2xl p-4 ${
            isLight
              ? 'border-slate-200 bg-slate-50 text-slate-700'
              : 'border-white/10 bg-black/30 text-gray-300'
          }`}
        >
          <div
            className={`p-3 rounded-xl border font-medium text-xs ${
              isLight
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
            }`}
          >
            본 Dotori All Note(DAN)는 사용자 개인정보나 문서 내용을 외부 서버로 전송하거나 수집하지 않는 100% 로컬 독립 안전 프로그램입니다.
          </div>

          <section className="space-y-1.5">
            <h3 className={`text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              [1. 개인정보 미수집 및 이용 약관]
            </h3>
            <p>
              Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 저장하지 않습니다.
              파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 악성코드 및 앱 본연의 기능과 무관한 코드가 전혀 포함되어 있지 않으며, 광고/스폰서 유도, 타 프로그램 설치 유도, 라이선스 침해 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.
            </p>
            <p>
              문서 열기 및 저장 시 요구되는 로컬 파일 접근은 사용자가 직접 선택한 문서를 읽고 내보내기 위한 최소한의 용도로만 사용됩니다.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className={`text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              [2. 한컴 공개 문서 형식 고지 및 상표권 안내]
            </h3>
            <div
              className={`p-3 rounded-xl border text-xs font-medium ${
                isLight
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-amber-500/10 border-amber-500/25 text-amber-200'
              }`}
            >
              본 제품은 한글과컴퓨터의 한/글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다.
            </div>
            <p className="text-xs">
              HWPX 포맷은 대한민국 국가표준(KS X 6101 / OWPML) 개방형 XML 규격을 기반으로 자체 구현되었습니다.
              Dotori All Note(DAN)는 (주)한글과컴퓨터와 무관한 독립 소프트웨어이며, HWP·HWPX·한글·한컴은 각 권리자의 등록상표입니다.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className={`text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              [3. 오픈소스 라이선스 고지]
            </h3>
            <p className="text-xs">
              본 프로그램은 외부 HWP 전용 오픈소스 코드(AGPL/GPL 포함)를 일체 사용하지 않았으며, 범용 MIT/ISC 라이선스의 웹 유틸리티만 포함합니다:
            </p>
            <ul className="list-disc pl-5 text-xs space-y-0.5">
              <li>React / React DOM — MIT License</li>
              <li>Lucide Icons (lucide-react) — ISC License</li>
              <li>JSZip — MIT License (or GPLv3 dual-licensed, used under MIT)</li>
              <li>pako (zlib/deflate) — MIT &amp; Zlib License</li>
              <li>fast-xml-parser — MIT License</li>
            </ul>
          </section>

          <div
            className={`pt-2 border-t text-[11px] ${
              isLight ? 'border-slate-200 text-slate-500' : 'border-white/10 text-gray-400'
            }`}
          >
            문의 및 버그 접수: leeshdang@gmail.com | https://dotoritools.com
          </div>
        </div>

        <div className="pt-4 flex items-center justify-end gap-3">
          {isFirstLaunch ? (
            <button
              onClick={onAgree}
              className="glow-btn px-6 py-2.5 rounded-xl text-sm font-bold text-white transition cursor-pointer shadow-lg shadow-pink-500/25"
            >
              {t.agreeAndStart}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="glow-btn px-6 py-2.5 rounded-xl text-sm font-bold text-white transition cursor-pointer shadow-lg shadow-pink-500/25"
            >
              {t.confirm}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

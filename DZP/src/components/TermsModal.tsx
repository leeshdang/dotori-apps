import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface TermsModalProps {
  theme: 'dotori' | 'fresh-white';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className={`w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[85vh] transition-colors duration-150 ${
        isLight
          ? 'bg-white border border-slate-200 text-slate-800 shadow-slate-300/50'
          : 'bg-[#12131D] border border-white/15 text-gray-200'
      }`}>
        {!isFirstLaunch && (
          <button
            onClick={onClose}
            className={`absolute top-5 right-5 p-2 rounded-xl transition ${
              isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/10'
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
            <h2 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.termsTitle}</h2>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Dotori Tools Ecosystem Privacy & Terms</p>
          </div>
        </div>

        <div className={`flex-1 overflow-y-auto pr-2 space-y-4 text-xs sm:text-sm leading-relaxed custom-scrollbar border rounded-2xl p-4 ${
          isLight ? 'border-slate-200 bg-slate-50 text-slate-700' : 'border-white/5 bg-black/30 text-gray-300'
        }`}>
          <div className={`p-3 rounded-xl border font-medium text-xs ${
            isLight
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            🛡️ 본 도토리집(Dotori Zip)은 그 어떠한 개인정보나 사용자 파일 내용을 외부로 전송하거나 수집하지 않는 100% 독립 안전 프로그램입니다.
          </div>

          <h3 className={`text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>[이용 약관 및 저작권 고지]</h3>
          <p>
            Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 저장하지 않습니다.
            파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 악성코드 및 앱 본연의 기능과 무관한 코드가 전혀 포함되어 있지 않으며, 광고/스폰서 유도, 타 프로그램 설치 유도, 라이선스 침해 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.
          </p>

          <p>
            앱 사용 과정에서 필수로 요구되는 저장소 파일 읽기/쓰기 접근은 압축 및 해제 기능의 정상적인 수행을 위한 최소한의 권한만을 사용합니다.
          </p>

          <h3 className={`text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>[오픈소스 라이선스 고지]</h3>
          <p>
            본 프로그램은 Igor Pavlov의 7-Zip(GNU LGPL) 엔진 기술을 기반으로 컴파일 및 연동되었으며, 모든 압축/해제 알고리즘은 상업적/비상업적 용도 모두에서 무료로 자유롭게 사용하실 수 있습니다.
          </p>

          <div className={`pt-2 border-t text-[11px] ${isLight ? 'border-slate-200 text-slate-500' : 'border-white/10 text-gray-400'}`}>
            문의 및 버그 접수: leeshdang@gmail.com | https://dotoritools.com
          </div>
        </div>

        <div className="pt-4 flex items-center justify-end gap-3">
          {isFirstLaunch ? (
            <button
              onClick={onAgree}
              className="glow-btn w-full py-3 rounded-xl text-sm font-bold text-white transition cursor-pointer shadow-lg shadow-pink-500/25"
            >
              {t.agreeAndStart}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="glow-btn px-6 py-2.5 rounded-xl text-xs font-bold text-white transition cursor-pointer"
            >
              {t.confirm}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

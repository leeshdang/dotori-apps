import React, { useState, useEffect } from 'react';
import { X, Sliders, CheckCircle2, AlertCircle, RefreshCw, Cpu, Layers } from 'lucide-react';
import { Language, SystemInfo } from '../types';
import { translations } from '../i18n/translations';

interface SettingsModalProps {
  theme: 'dotori' | 'fresh-white';
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  defaultFormat: string;
  setDefaultFormat: (val: string) => void;
  defaultLevel: number;
  setDefaultLevel: (val: number) => void;
  cpuThreads: number;
  setCpuThreads: (val: number) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  theme,
  isOpen,
  onClose,
  lang,
  defaultFormat,
  setDefaultFormat,
  defaultLevel,
  setDefaultLevel,
  cpuThreads,
  setCpuThreads,
}) => {
  if (!isOpen) return null;
  const t = translations[lang];
  const isLight = theme === 'fresh-white';

  const [registryRegistered, setRegistryRegistered] = useState<boolean>(false);
  const [loadingReg, setLoadingReg] = useState<boolean>(false);
  const [regMessage, setRegMessage] = useState<string>('');
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);

  useEffect(() => {
    checkReg();
    if (window.electronAPI) {
      window.electronAPI.getSystemInfo().then(setSystemInfo).catch(console.error);
    }
  }, []);

  const checkReg = async () => {
    if (!window.electronAPI) return;
    try {
      const isInstalled = await window.electronAPI.checkRegistryStatus();
      setRegistryRegistered(isInstalled);
    } catch {
      setRegistryRegistered(false);
    }
  };

  const handleInstallRegistry = async () => {
    if (!window.electronAPI) return;
    setLoadingReg(true);
    setRegMessage('');
    try {
      const ok = await window.electronAPI.installRegistry();
      if (ok) {
        setRegistryRegistered(true);
        setRegMessage(t.registrySuccess);
      }
    } catch (err: any) {
      setRegMessage('Error: ' + err.message);
    } finally {
      setLoadingReg(false);
    }
  };

  const handleUninstallRegistry = async () => {
    if (!window.electronAPI) return;
    setLoadingReg(true);
    setRegMessage('');
    try {
      const ok = await window.electronAPI.uninstallRegistry();
      if (ok) {
        setRegistryRegistered(false);
        setRegMessage(t.registryRemoveSuccess);
      }
    } catch (err: any) {
      setRegMessage('Error: ' + err.message);
    } finally {
      setLoadingReg(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className={`w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] transition-colors duration-150 ${
        isLight
          ? 'bg-white border border-slate-200 text-slate-800 shadow-slate-300/50'
          : 'bg-[#12131D] border border-white/15 text-gray-200'
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition ${
            isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-pink-500/20 to-indigo-500/20 border border-pink-500/30">
            <Sliders className="w-6 h-6 text-pink-500" />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.settings}</h2>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>성능 최적화 및 윈도우 우클릭 메뉴 연동</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
          {/* Windows Context Menu (우클릭 메뉴) */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.contextMenuIntegration || t.shellIntegration || '탐색기 우클릭 메뉴 연동'}</h3>
                <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>탐색기에서 파일 우클릭 시 '도토리집으로 압축하기/풀기' 메뉴 활성화</p>
              </div>
              <div className="flex items-center gap-1.5">
                {registryRegistered ? (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>등록됨</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                    <AlertCircle className="w-3 h-3" />
                    <span>미등록</span>
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={loadingReg}
                onClick={handleInstallRegistry}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.installContextMenu || t.installRegistry || '우클릭 메뉴 등록'}</span>
              </button>
              <button
                type="button"
                disabled={loadingReg}
                onClick={handleUninstallRegistry}
                className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold rounded-xl transition cursor-pointer border disabled:opacity-50 ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-gray-300 hover:text-white'
                }`}
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.uninstallContextMenu || t.uninstallRegistry || '우클릭 메뉴 해제'}</span>
              </button>
            </div>

            {regMessage && (
              <p className="text-[11px] text-indigo-500 font-medium">{regMessage}</p>
            )}
          </div>

          {/* Multithreading CPU Setting */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
          }`}>
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-pink-500" />
              <label className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.multithreadingSettings || 'CPU 멀티스레드 설정'}</label>
            </div>

            <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              압축 시 사용할 CPU 스레드 수를 설정합니다. 최대 스레드 설정 시 압축 성능이 극대화됩니다.
            </p>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className={isLight ? 'text-slate-600' : 'text-gray-300'}>스레드 할당:</span>
                <span className="font-bold text-pink-500">
                  {cpuThreads === 0 ? '자동 (최대 코어 풀가동)' : `${cpuThreads} 스레드`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={systemInfo?.cpus || 16}
                value={cpuThreads}
                onChange={(e) => setCpuThreads(Number(e.target.value))}
                className="w-full accent-pink-500 cursor-pointer"
              />
              <div className={`flex justify-between text-[10px] font-mono ${isLight ? 'text-slate-400' : 'text-gray-500'}`}>
                <span>0 (자동)</span>
                <span>{systemInfo ? `${systemInfo.cpus} Cores` : '16 Cores'}</span>
              </div>
            </div>
          </div>

          {/* Default Compression Preferences */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
          }`}>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" />
              <label className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>기본 압축 설정</label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>기본 포맷</label>
                <select
                  value={defaultFormat}
                  onChange={(e) => setDefaultFormat(e.target.value)}
                  className={`w-full px-2.5 py-1.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                    isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-black/40 border-white/10 text-gray-200'
                  }`}
                >
                  <option value="zip">ZIP (표준)</option>
                  <option value="7z">7z (초고압축)</option>
                  <option value="tar">TAR</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>기본 레벨</label>
                <select
                  value={defaultLevel}
                  onChange={(e) => setDefaultLevel(Number(e.target.value))}
                  className={`w-full px-2.5 py-1.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500/50 border ${
                    isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-black/40 border-white/10 text-gray-200'
                  }`}
                >
                  <option value="1">1 (빠름)</option>
                  <option value="5">5 (보통 표준)</option>
                  <option value="7">7 (최대)</option>
                  <option value="9">9 (울트라)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="glow-btn px-6 py-2.5 rounded-xl text-xs font-bold text-white transition cursor-pointer"
          >
            {t.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};

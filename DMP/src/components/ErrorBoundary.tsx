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

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled DMP Error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    try {
      window.location.reload();
    } catch {
      window.location.href = window.location.href;
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen w-screen bg-[#090A10] text-gray-100 flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="max-w-md w-full bg-[#12131D] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-pink-500/20 text-pink-400 flex items-center justify-center border border-pink-500/30 shadow-lg shadow-pink-500/20">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">화면을 표시하는 중 오류가 발생했습니다</h2>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                오류로 인해 일시적으로 화면 렌더링이 중단되었습니다.<br />
                아래 버튼을 눌러 플레이어를 다시 시작하세요.
              </p>
            </div>
            {this.state.error && (
              <div className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-left overflow-x-auto text-[11px] font-mono text-gray-400 max-h-24">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}
            <button
              onClick={this.handleReload}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-pink-500/25 active:scale-95 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>플레이어 다시 시작</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

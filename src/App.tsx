/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LayoutDashboard, BrainCircuit, HardHat, Info } from 'lucide-react';
import { CostAnalysisTool } from './components/CostAnalysisTool';
import { AIAnalyzerTool } from './components/AIAnalyzerTool';
import { clsx } from 'clsx';

type ToolId = 'cost' | 'ai';

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('cost');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Global Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <HardHat size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-tight">건설 통합 분석 & 관리</h1>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">Construction Intelligence Hub</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl shadow-inner">
            <button
              onClick={() => setActiveTool('cost')}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all",
                activeTool === 'cost' 
                  ? "bg-white text-primary shadow-sm" 
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-200"
              )}
            >
              <LayoutDashboard size={16} />
              공사비 변동분석
            </button>
            <button
              onClick={() => setActiveTool('ai')}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all",
                activeTool === 'ai' 
                  ? "bg-white text-primary shadow-sm" 
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-200"
              )}
            >
              <BrainCircuit size={16} />
              문서 AI 분석기
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex flex-col items-end mr-2">
              <span className="text-xs font-bold text-slate-700">관리자 모드</span>
              <span className="text-[10px] text-green-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                시스템 정상
              </span>
            </div>
            <button className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors">
              <Info size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {/* Mobile Navigation */}
        <div className="md:hidden mb-6 flex gap-2 no-print">
          <button
            onClick={() => setActiveTool('cost')}
            className={clsx(
              "flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border transition-all",
              activeTool === 'cost' 
                ? "bg-primary border-primary text-white" 
                : "bg-white border-slate-200 text-slate-600"
            )}
          >
            <LayoutDashboard size={20} />
            <span className="text-xs font-bold">공사비 지표</span>
          </button>
          <button
            onClick={() => setActiveTool('ai')}
            className={clsx(
              "flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border transition-all",
              activeTool === 'ai' 
                ? "bg-primary border-primary text-white" 
                : "bg-white border-slate-200 text-slate-600"
            )}
          >
            <BrainCircuit size={20} />
            <span className="text-xs font-bold">AI 분석기</span>
          </button>
        </div>

        {activeTool === 'cost' ? <CostAnalysisTool /> : <AIAnalyzerTool />}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 mt-auto no-print">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-xs">
          <p>© 2026 건설 통합 분석 시스템. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-600 transition-colors underline-offset-4 hover:underline">이용약관</a>
            <a href="#" className="hover:text-slate-600 transition-colors underline-offset-4 hover:underline">개인정보처리방침</a>
            <a href="#" className="hover:text-slate-600 transition-colors underline-offset-4 hover:underline">기술지원</a>
          </div>
        </div>
      </footer>

      {/* Print Header (Only visible when printing) */}
      <div className="hidden print-only p-8 border-b-2 border-slate-900 mb-8">
        <h1 className="text-3xl font-black text-slate-900 mb-2">건설 프로젝트 통합 분석 보고서</h1>
        <div className="flex justify-between text-sm text-slate-600">
          <span>작성일: {new Date().toLocaleDateString('ko-KR')}</span>
          <span>분류: {activeTool === 'cost' ? '공사비 변동분석' : 'AI 문서 분석'}</span>
        </div>
      </div>
    </div>
  );
}


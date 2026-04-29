import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell 
} from 'recharts';
import { Plus, Trash2, Download, AlertTriangle, PlayCircle } from 'lucide-react';
import { CostRow, DEFAULT_CATEGORIES, REASON_OPTIONS, ChangeReason } from '../types';
import { cn } from '../lib/utils';

const COLORS = ['#1565c0', '#42a5f5', '#66bb6a', '#ffa726', '#ef5350'];

export const CostAnalysisTool: React.FC = () => {
  const [rows, setRows] = useState<CostRow[]>(
    DEFAULT_CATEGORIES.map((cat, i) => ({
      id: `initial-${i}`,
      category: cat,
      originalAmount: 0,
      modifiedAmount: 0,
      reason: '설계변경'
    }))
  );

  const addRow = () => {
    setRows([...rows, {
      id: Math.random().toString(36).substr(2, 9),
      category: '',
      originalAmount: 0,
      modifiedAmount: 0,
      reason: '설계변경'
    }]);
  };

  const deleteRow = (id: string) => {
    setRows(rows.filter(row => row.id !== id));
  };

  const updateRow = (id: string, field: keyof CostRow, value: any) => {
    setRows(rows.map(row => row.id === id ? { ...row, [field]: value } : row));
  };

  const loadExampleData = () => {
    const examples = [
      { cat: '토공사', orig: 50000000, mod: 55000000, r: '설계변경' },
      { cat: '기초공사', orig: 80000000, mod: 88000000, r: '물가변동' },
      { cat: '철근콘크리트공사', orig: 150000000, mod: 165000000, r: '설계변경' },
      { cat: '철골공사', orig: 120000000, mod: 110000000, r: '공법변경' },
      { cat: '조적공사', orig: 30000000, mod: 32000000, r: '기타 계약변경' },
      { cat: '방수공사', orig: 20000000, mod: 21000000, r: '설계변경' },
      { cat: '창호공사', orig: 45000000, mod: 48000000, r: '물가변동' },
      { cat: '기계설비', orig: 60000000, mod: 65000000, r: '클레임' },
      { cat: '전기설비', orig: 55000000, mod: 58000000, r: '설계변경' },
      { cat: '소방공사', orig: 40000000, mod: 42000000, r: '물가변동' },
    ];
    setRows(examples.map((ex, i) => ({
      id: `ex-${i}`,
      category: ex.cat,
      originalAmount: ex.orig,
      modifiedAmount: ex.mod,
      reason: ex.r as ChangeReason
    })));
  };

  const stats = useMemo(() => {
    const totalOriginal = rows.reduce((acc, row) => acc + Number(row.originalAmount), 0);
    const totalModified = rows.reduce((acc, row) => acc + Number(row.modifiedAmount), 0);
    const totalDiff = totalModified - totalOriginal;
    const totalRate = totalOriginal !== 0 ? (totalDiff / totalOriginal) * 100 : 0;

    const byReason = rows.reduce((acc, row) => {
      const diff = Number(row.modifiedAmount) - Number(row.originalAmount);
      acc[row.reason] = (acc[row.reason] || 0) + diff;
      return acc;
    }, {} as Record<string, number>);

    const highChangeCategories = rows
      .map(row => ({
        ...row,
        diff: Number(row.modifiedAmount) - Number(row.originalAmount),
        rate: Number(row.originalAmount) !== 0 ? ((Number(row.modifiedAmount) - Number(row.originalAmount)) / Number(row.originalAmount)) * 100 : 0
      }))
      .filter(row => Math.abs(row.rate) >= 10);

    return { totalOriginal, totalModified, totalDiff, totalRate, byReason, highChangeCategories };
  }, [rows]);

  const chartData = useMemo(() => rows.map(row => ({
    name: row.category || '미지정',
    당초: row.originalAmount,
    변경: row.modifiedAmount,
    증감: row.modifiedAmount - row.originalAmount
  })), [rows]);

  const pieData = useMemo(() => Object.entries(stats.byReason).map(([name, value]) => ({
    name,
    value: Math.abs(value)
  })), [stats.byReason]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(val);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          📊 공사비 변동분석 & 설계변경 관리
        </h2>
        <div className="flex gap-2">
          <button onClick={loadExampleData} className="btn-secondary flex items-center gap-2">
            <PlayCircle size={18} /> 예시 데이터
          </button>
          <button onClick={() => window.print()} className="btn-primary flex items-center gap-2">
            <Download size={18} /> 보고서 인쇄
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '당초 총 공사비', value: stats.totalOriginal, color: 'text-slate-600' },
          { label: '변경 후 총 공사비', value: stats.totalModified, color: 'text-primary' },
          { label: '총 증감액', value: stats.totalDiff, color: stats.totalDiff > 0 ? 'text-red-600' : 'text-blue-600' },
          { label: '총 증감률', value: `${stats.totalRate.toFixed(2)}%`, color: stats.totalDiff > 0 ? 'text-red-600' : 'text-blue-600', isRate: true }
        ].map((item, i) => (
          <div key={i} className="card p-4 flex flex-col justify-center border-l-4 border-l-primary/20">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{item.label}</span>
            <span className={cn("text-xl font-bold", item.color)}>
              {typeof item.value === 'number' ? formatCurrency(item.value) : item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Main Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-3 text-sm font-semibold text-slate-600 w-12 text-center no-print">#</th>
                <th className="p-3 text-sm font-semibold text-slate-600">공종명</th>
                <th className="p-3 text-sm font-semibold text-slate-600">당초 금액 (원)</th>
                <th className="p-3 text-sm font-semibold text-slate-600">변경 금액 (원)</th>
                <th className="p-3 text-sm font-semibold text-slate-600">증감액 (원)</th>
                <th className="p-3 text-sm font-semibold text-slate-600">증감률 (%)</th>
                <th className="p-3 text-sm font-semibold text-slate-600">변경 사유</th>
                <th className="p-3 text-sm font-semibold text-slate-600 w-12 no-print"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, index) => {
                const diff = Number(row.modifiedAmount) - Number(row.originalAmount);
                const rate = Number(row.originalAmount) !== 0 ? (diff / Number(row.originalAmount)) * 100 : 0;
                
                return (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 text-sm text-slate-400 text-center no-print">{index + 1}</td>
                    <td className="p-2">
                      <input 
                        type="text" 
                        value={row.category} 
                        onChange={(e) => updateRow(row.id, 'category', e.target.value)}
                        className="input-field border-transparent hover:border-slate-200 bg-transparent"
                        placeholder="공종 입력"
                      />
                    </td>
                    <td className="p-2">
                      <input 
                        type="number" 
                        value={row.originalAmount} 
                        onChange={(e) => updateRow(row.id, 'originalAmount', Number(e.target.value))}
                        className="input-field border-transparent hover:border-slate-200 bg-transparent text-right font-mono"
                      />
                    </td>
                    <td className="p-2">
                      <input 
                        type="number" 
                        value={row.modifiedAmount} 
                        onChange={(e) => updateRow(row.id, 'modifiedAmount', Number(e.target.value))}
                        className="input-field border-transparent hover:border-slate-200 bg-transparent text-right font-mono"
                      />
                    </td>
                    <td className="p-3 text-right font-mono font-medium">
                      <span className={diff > 0 ? 'text-red-600' : diff < 0 ? 'text-blue-600' : 'text-slate-400'}>
                        {diff > 0 ? '+' : ''}{formatCurrency(diff)}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono font-medium">
                      <span className={Math.abs(rate) >= 10 ? 'px-2 py-1 bg-amber-50 text-amber-700 rounded border border-amber-200' : ''}>
                        {rate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-2">
                      <select 
                        value={row.reason} 
                        onChange={(e) => updateRow(row.id, 'reason', e.target.value)}
                        className="input-field border-transparent hover:border-slate-200 bg-transparent"
                      >
                        {REASON_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    </td>
                    <td className="p-2 no-print">
                      <button onClick={() => deleteRow(row.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-3 bg-slate-50 border-t border-slate-200 no-print">
          <button onClick={addRow} className="text-primary hover:text-blue-700 text-sm font-medium flex items-center gap-1">
            <Plus size={16} /> 공종 행 추가
          </button>
        </div>
      </div>

      {/* Analysis Comment & Alerts */}
      {stats.highChangeCategories.length > 0 && (
        <div className="card bg-amber-50 border-amber-200 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-800 font-bold">
            <AlertTriangle size={20} /> 주의: 급격한 예산 변동 발생
          </div>
          <div className="text-amber-700 text-sm">
            다음 공종들의 증감률이 10%를 초과하였습니다: 
            <span className="font-bold ml-1">
              {stats.highChangeCategories.map(c => c.category).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10">
        <div className="card p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">공종별 공사비 비교 (당초 vs 변경)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={chartData} margin={{ left: 40, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                <ChartTooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Bar dataKey="당초" fill="#94a3b8" radius={[0, 4, 4, 0]} barSize={10} />
                <Bar dataKey="변경" fill="#1565c0" radius={[0, 4, 4, 0]} barSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">변경 사유별 비중 (절대금액 기준)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card p-6 bg-slate-900 text-white">
        <h3 className="text-lg font-bold mb-4">💡 분석 요약 리포트</h3>
        <p className="text-slate-300 leading-relaxed">
          본 프로젝트의 총 공사비는 당초 <span className="text-white font-bold">{formatCurrency(stats.totalOriginal)}</span>에서 
          <span className="text-white font-bold">{formatCurrency(stats.totalModified)}</span>으로 
          <span className={cn("font-bold ml-1", stats.totalDiff > 0 ? "text-red-400" : "text-blue-400")}>
            {formatCurrency(Math.abs(stats.totalDiff))} ({stats.totalRate.toFixed(2)}%) {stats.totalDiff > 0 ? '증가' : '감소'}
          </span>하였습니다.
        </p>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-y-2 text-sm text-slate-400">
          {Object.entries(stats.byReason).map(([reason, amount]) => (
            <div key={reason}>
              • {reason}: <span className="text-slate-200">{formatCurrency(amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

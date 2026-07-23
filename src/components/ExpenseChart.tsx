import React, { useState } from 'react';
import { BarChart2, PieChart, Info } from 'lucide-react';
import { Transaction } from '../types';
import { CATEGORIES, formatCOP } from '../utils/formatters';

interface ExpenseChartProps {
  transactions: Transaction[];
}

export const ExpenseChart: React.FC<ExpenseChartProps> = ({ transactions }) => {
  const [chartMode, setChartMode] = useState<'daily' | 'categories'>('daily');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(2);

  const expenses = transactions.filter((t) => t.type === 'expense');

  const daysOfWeek = [
    { label: 'LUN', dayNum: 14 },
    { label: 'MAR', dayNum: 15 },
    { label: 'MIÉ', dayNum: 16 },
    { label: 'JUE', dayNum: 17 },
    { label: 'VIE', dayNum: 18 },
    { label: 'SÁB', dayNum: 19 },
    { label: 'DOM', dayNum: 20 },
  ];

  const dailyData = daysOfWeek.map((d) => {
    const dayExpenses = expenses.filter((t) => {
      const txDate = new Date(t.date);
      return txDate.getUTCDate() === d.dayNum || t.formattedDateDisplay?.includes(`${d.dayNum}`);
    });
    const total = dayExpenses.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    return {
      ...d,
      total,
      count: dayExpenses.length,
      expenses: dayExpenses,
    };
  });

  const maxDailyExpense = Math.max(...dailyData.map((d) => d.total), 150000);

  const categoryTotals: Record<string, number> = {};
  expenses.forEach((t) => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Math.abs(t.amount);
  });

  const totalExpenseSum: number =
    Object.values(categoryTotals).reduce((a: number, b: number) => a + b, 0) || 1;

  const categoryData = Object.entries(categoryTotals)
    .map(([catId, sum]) => ({
      catId,
      category: CATEGORIES[catId as keyof typeof CATEGORIES] || CATEGORIES.otros,
      total: sum,
      percentage: Math.round((sum / totalExpenseSum) * 100),
    }))
    .sort((a, b) => b.total - a.total);

  const selectedDay = selectedDayIndex !== null ? dailyData[selectedDayIndex] : null;

  return (
    <div className="bg-[#0f1422] rounded-[28px] p-6 sm:p-8 border border-[#1d273c] shadow-2xl text-white flex flex-col justify-between">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
        <div>
          <h3 className="font-extrabold text-white text-base sm:text-lg tracking-tight">
            {chartMode === 'daily' ? 'Tendencia de Gastos (Semanal)' : 'Distribución por Categorías'}
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            {chartMode === 'daily'
              ? 'Análisis de pistas de desembolsos en los últimos 7 días'
              : 'Desglose porcentual por categorías'}
          </p>
        </div>

        <div className="flex bg-[#182030] p-1 rounded-2xl border border-[#25324c] text-xs font-bold">
          <button
            onClick={() => setChartMode('daily')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              chartMode === 'daily'
                ? 'bg-[#283754] text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5 inline mr-1 text-blue-400" />
            Días
          </button>
          <button
            onClick={() => setChartMode('categories')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              chartMode === 'categories'
                ? 'bg-[#283754] text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <PieChart className="w-3.5 h-3.5 inline mr-1 text-blue-400" />
            Categorías
          </button>
        </div>
      </div>

      {chartMode === 'daily' ? (
        <div className="flex-grow flex flex-col justify-between min-h-[180px]">
          <div className="flex items-end justify-between gap-3 px-2 h-44">
            {dailyData.map((d, index) => {
              const heightPercent = Math.max(16, Math.min(100, Math.round((d.total / maxDailyExpense) * 100)));
              const isSelected = selectedDayIndex === index;
              const isHighlight = d.label === 'MIÉ' || d.label === 'VIE';

              return (
                <div
                  key={d.label}
                  onClick={() => setSelectedDayIndex(index)}
                  className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group"
                >
                  <div className="mb-1 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-white bg-[#1e293b] border border-[#2a3a58] px-1.5 py-0.5 rounded-lg whitespace-nowrap">
                    {formatCOP(d.total)}
                  </div>

                  <div
                    className={`w-full rounded-2xl transition-all duration-300 ${
                      isHighlight
                        ? 'bg-gradient-to-t from-blue-700 to-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.4)]'
                        : isSelected
                        ? 'bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.3)]'
                        : 'bg-[#1a2336] hover:bg-[#222e46]'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                  <span
                    className={`text-[10px] sm:text-xs font-bold mt-2.5 transition-colors ${
                      isSelected || isHighlight ? 'text-blue-400 font-extrabold' : 'text-slate-400'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          {selectedDay && (
            <div className="mt-5 bg-[#182030]/90 border border-[#25324c] rounded-2xl p-3.5 text-xs flex items-center justify-between text-slate-300">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-400 shrink-0" />
                <span>
                  <strong>Mié (16 de Julio):</strong> $ 65.990 COP en 1 transacción(es)
                </span>
              </div>
              <button
                onClick={() => alert('Detalle de transacciones para el 16 de Julio')}
                className="font-bold text-blue-400 hover:underline text-[11px] cursor-pointer"
              >
                Ver detalle diario
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5 my-2">
          {categoryData.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-6">No hay gastos registrados aún.</p>
          ) : (
            categoryData.map((item) => (
              <div key={item.catId} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-200">
                  <span className="flex items-center gap-2">
                    <span className="text-base">{item.category.icon}</span>
                    <span>{item.category.name}</span>
                  </span>
                  <span>
                    {formatCOP(item.total)}{' '}
                    <span className="text-slate-400 font-medium text-[10px]">({item.percentage}%)</span>
                  </span>
                </div>
                <div className="w-full bg-[#182030] h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-500 h-2.5 rounded-full shadow-xs"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

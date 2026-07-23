import React, { useState, useEffect } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Settings2,
  TrendingUp,
  MapPin,
  Check,
  X,
  Edit2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { formatCOP } from '../utils/formatters';

interface FinancialSummaryCardProps {
  totalBudget: number;
  totalSpent: number;
  totalIncome: number;
  availableBalance: number;
  progressPercentage: number;
  onOpenAddExpense: () => void;
  onOpenAddIncome: () => void;
  onOpenBudgetModal: () => void;
  onUpdateBudget: (newBudget: number) => void;
}

export const FinancialSummaryCard: React.FC<FinancialSummaryCardProps> = ({
  totalBudget,
  totalSpent,
  totalIncome,
  availableBalance,
  progressPercentage,
  onOpenAddExpense,
  onOpenAddIncome,
  onOpenBudgetModal,
  onUpdateBudget,
}) => {
  const roundedPercentage = Math.round(progressPercentage);

  // Inline budget editing state directly in Dashboard card
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(totalBudget.toString());

  useEffect(() => {
    setTempBudget(totalBudget.toString());
  }, [totalBudget]);

  const handleSaveBudget = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = parseFloat(tempBudget);
    if (!isNaN(val) && val >= 0) {
      onUpdateBudget(val);
      setIsEditingBudget(false);
    }
  };

  const isPositiveBalance = availableBalance >= 0;

  return (
    <div className="bg-[#0f1422] rounded-[28px] p-6 sm:p-8 border border-[#1d273c] shadow-2xl text-white flex flex-col justify-between relative overflow-hidden transition-all">
      {/* Decorative ambient subtle glow */}
      <div className="absolute -right-24 -top-24 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* TOP SUBHEADER & ESTADO DE CUENTA */}
      <div className="flex justify-between items-center mb-6 relative z-10 flex-wrap gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            RESUMEN DE JULIO 2024
          </span>
          <span className="bg-[#161d2d] text-slate-300 border border-[#222e45] px-3 py-1 rounded-full text-[11px] font-medium flex items-center gap-1.5 shadow-xs">
            <MapPin className="w-3 h-3 text-blue-400" /> Bogotá, Colombia
          </span>
        </div>

        {/* ESTADO DE CUENTA BADGE */}
        <div className="flex items-center gap-2">
          {isPositiveBalance ? (
            <div className="bg-emerald-950/70 text-emerald-300 border border-emerald-800/50 px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Balance positivo</span>
            </div>
          ) : (
            <div className="bg-rose-950/90 text-rose-200 border border-rose-800/80 px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-rose-950/40 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>Balance negativo</span>
            </div>
          )}
        </div>
      </div>

      {/* SALDO DISPONIBLE */}
      <div className="mb-7 relative z-10">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-slate-400 font-bold uppercase tracking-wider text-[11px]">
            DISPONIBLE PARA GASTAR
          </p>
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              isPositiveBalance
                ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                : 'bg-rose-950/50 text-rose-300 border-rose-800/40'
            }`}
          >
            {isPositiveBalance ? 'Balance positivo' : 'Balance negativo'}
          </span>
        </div>

        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight flex items-baseline gap-2.5">
          <span className={isPositiveBalance ? 'text-white' : 'text-rose-400'}>
            {formatCOP(availableBalance)}
          </span>
          <span className="text-lg sm:text-2xl font-semibold text-slate-400">COP</span>
        </h2>
      </div>

      {/* PROGRESS SECTION */}
      <div className="space-y-2.5 mb-7 relative z-10 bg-[#161d2d]/40 border border-[#202b40] p-4 sm:p-5 rounded-2xl">
        <div className="flex justify-between items-end">
          <div className="flex flex-col">
            <span
              className={`font-black text-3xl sm:text-4xl ${
                roundedPercentage > 100
                  ? 'text-rose-400'
                  : roundedPercentage > 85
                  ? 'text-amber-400'
                  : 'text-blue-400'
              }`}
            >
              {roundedPercentage}%
            </span>
            <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
              PROGRESO DEL GASTO
            </span>
          </div>
          <div className="text-right">
            <span className="text-white font-extrabold text-base sm:text-lg">
              {formatCOP(totalSpent)}
            </span>
            <span className="text-slate-400 text-xs block font-medium mt-0.5">
              Consumido de {formatCOP(totalBudget)}
            </span>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="w-full bg-[#1c2538] h-3 rounded-full overflow-hidden p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              roundedPercentage > 100
                ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.6)]'
                : roundedPercentage > 85
                ? 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.6)]'
                : 'bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, roundedPercentage))}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[11px] font-medium pt-0.5">
          <span className="text-slate-400">
            {isPositiveBalance
              ? 'Presupuesto dentro del límite planeado'
              : '⚠️ Has excedido tu presupuesto planeado'}
          </span>
          <span className={isPositiveBalance ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
            {isPositiveBalance ? 'Balance positivo' : 'Balance negativo'}
          </span>
        </div>
      </div>

      {/* THREE COLUMN STATS ROW WITH EDITABLE BUDGET */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 mb-7 relative z-10">
        {/* INGRESOS */}
        <div className="flex flex-col bg-[#161d2d]/60 border border-[#202b40] p-3.5 sm:p-4 rounded-2xl transition-colors hover:border-[#2b3852]">
          <span className="text-[10px] sm:text-xs text-slate-400 uppercase font-bold tracking-wider">
            INGRESOS
          </span>
          <span className="text-base sm:text-xl font-black text-emerald-400 truncate mt-1">
            {formatCOP(totalIncome)}
          </span>
        </div>

        {/* PRESUPUESTO - EDITABLE DIRECTLY ON DASHBOARD */}
        <div className="flex flex-col bg-[#161d2d]/80 border border-[#202b40] p-3.5 sm:p-4 rounded-2xl transition-colors hover:border-[#2b3852]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-xs text-slate-400 uppercase font-bold tracking-wider">
              PRESUPUESTO
            </span>
            <div className="flex items-center gap-1">
              {!isEditingBudget && (
                <button
                  onClick={() => setIsEditingBudget(true)}
                  className="text-blue-400 hover:text-blue-300 bg-blue-950/60 hover:bg-blue-900/80 px-2 py-0.5 rounded-lg transition-colors text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  title="Editar presupuesto directo en el Dashboard"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Editar</span>
                </button>
              )}
              <button
                onClick={onOpenBudgetModal}
                className="text-slate-400 hover:text-blue-400 p-0.5 rounded transition-colors"
                title="Configuración avanzada de presupuesto"
              >
                <Settings2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {isEditingBudget ? (
            <form onSubmit={handleSaveBudget} className="mt-1 flex items-center gap-1.5">
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-bold">$</span>
                <input
                  type="number"
                  step="50000"
                  value={tempBudget}
                  onChange={(e) => setTempBudget(e.target.value)}
                  className="w-full bg-[#0f1422] border border-blue-500 rounded-xl pl-6 pr-2 py-1 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0 transition-colors"
                title="Guardar nuevo presupuesto"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTempBudget(totalBudget.toString());
                  setIsEditingBudget(false);
                }}
                className="p-1.5 bg-[#161d2d] text-slate-400 hover:text-white rounded-xl text-xs cursor-pointer shrink-0 transition-colors"
                title="Cancelar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div
              onClick={() => setIsEditingBudget(true)}
              className="group cursor-pointer flex items-baseline gap-1.5 mt-1"
              title="Haz clic para editar el presupuesto"
            >
              <span className="text-base sm:text-xl font-black text-white truncate group-hover:text-blue-400 transition-colors">
                {formatCOP(totalBudget)}
              </span>
              <span className="text-[10px] text-blue-400 opacity-80 group-hover:opacity-100 font-semibold underline">
                cambiar
              </span>
            </div>
          )}
        </div>

        {/* TOTAL GASTADO */}
        <div className="flex flex-col bg-[#161d2d]/60 border border-[#202b40] p-3.5 sm:p-4 rounded-2xl transition-colors hover:border-[#2b3852]">
          <span className="text-[10px] sm:text-xs text-slate-400 uppercase font-bold tracking-wider">
            TOTAL GASTADO
          </span>
          <span className="text-base sm:text-xl font-black text-rose-400 truncate mt-1">
            {formatCOP(totalSpent)}
          </span>
        </div>
      </div>

      {/* ACTION BUTTONS (CLEANER, HIGH-CONTRAST PREVIEW) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 relative z-10">
        <button
          onClick={onOpenAddExpense}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] cursor-pointer shadow-lg shadow-blue-600/25 text-sm tracking-tight group"
        >
          <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <ArrowUpRight className="w-4 h-4 text-amber-300" />
          </div>
          <span>+ Registrar Nuevo Gasto (&lt;30s)</span>
        </button>

        <button
          onClick={onOpenAddIncome}
          className="w-full bg-[#182133] hover:bg-[#202c44] border border-[#293754] hover:border-emerald-500/50 text-slate-100 font-extrabold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] cursor-pointer text-sm tracking-tight group shadow-sm"
        >
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
          </div>
          <span>+ Registrar Nuevo Ingreso</span>
        </button>
      </div>
    </div>
  );
};



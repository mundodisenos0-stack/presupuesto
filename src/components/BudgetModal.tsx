import React, { useState } from 'react';
import { X, Settings, DollarSign } from 'lucide-react';
import { formatCOP } from '../utils/formatters';

interface BudgetModalProps {
  isOpen: boolean;
  currentBudget: number;
  onClose: () => void;
  onUpdateBudget: (newBudget: number) => void;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  currentBudget,
  onClose,
  onUpdateBudget,
}) => {
  if (!isOpen) return null;

  const [budgetStr, setBudgetStr] = useState(currentBudget.toString());

  const quickSalaries = [
    { label: '1 SMMLV (Mínimo)', value: 1300000 },
    { label: 'Promedio ($2.500.000)', value: 2500000 },
    { label: 'Profesional ($3.200.000)', value: 3200000 },
    { label: 'Avanzado ($5.000.000)', value: 5000000 },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(budgetStr.replace(/[^0-9]/g, ''));
    if (isNaN(numeric) || numeric <= 0) {
      alert('Ingresa un presupuesto válido.');
      return;
    }
    onUpdateBudget(numeric);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-[#131825] w-full max-w-md rounded-3xl p-6 shadow-2xl border border-[#1e283d] text-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" />
            Ajustar Presupuesto Mensual
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-[#182030] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-4">
          Establece la meta máxima de gasto planeada para este mes. El saldo disponible se
          recalculará automáticamente.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Presupuesto Total (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-400">$</span>
              <input
                type="number"
                required
                min="100000"
                step="50000"
                value={budgetStr}
                onChange={(e) => setBudgetStr(e.target.value)}
                className="w-full bg-[#182030] border border-[#25324c] rounded-xl pl-8 pr-12 py-2.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-semibold">
                COP
              </span>
            </div>
            {budgetStr && !isNaN(Number(budgetStr)) && (
              <p className="text-[11px] text-blue-400 font-medium mt-1">
                = {formatCOP(Number(budgetStr))} COP
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Sugerencias de salarios en Colombia
            </label>
            <div className="grid grid-cols-2 gap-2">
              {quickSalaries.map((sal, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setBudgetStr(sal.value.toString())}
                  className="bg-[#182030] hover:bg-[#222e46] border border-[#25324c] text-left p-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  <p className="font-semibold text-slate-200">{sal.label}</p>
                  <p className="text-[10px] text-slate-400">{formatCOP(sal.value)}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              Actualizar Presupuesto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React from 'react';
import { X, ListFilter, Plus } from 'lucide-react';
import { Transaction } from '../types';
import { RecentMovements } from './RecentMovements';

interface MovementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onOpenAddExpense: () => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export const MovementsModal: React.FC<MovementsModalProps> = ({
  isOpen,
  onClose,
  transactions,
  onDeleteTransaction,
  onOpenAddExpense,
  onSelectTransaction,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto animate-fadeIn">
      <div className="bg-[#131825] w-full max-w-4xl rounded-[32px] border border-[#1e283d] shadow-2xl text-white my-auto max-h-[90vh] flex flex-col overflow-hidden relative">
        {/* MODAL HEADER BAR */}
        <div className="p-5 sm:p-6 border-b border-[#1e283d] flex items-center justify-between gap-4 bg-[#182030]/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
              <ListFilter className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                Historial Completo de Movimientos
              </h2>
              <p className="text-xs text-slate-400">
                {transactions.length} registros en el presupuesto actual del mes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenAddExpense();
              }}
              className="hidden sm:flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold px-3.5 py-2 rounded-2xl text-xs transition-all shadow-md shadow-blue-600/30 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Nuevo Gasto</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-2xl bg-[#131825] border border-[#25324c] hover:bg-[#222e46] transition-colors cursor-pointer"
              title="Cerrar ventana"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MODAL BODY WITH MOVEMENTS LIST */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          <RecentMovements
            transactions={transactions}
            onDeleteTransaction={onDeleteTransaction}
            onOpenAddExpense={() => {
              onClose();
              onOpenAddExpense();
            }}
            onSelectTransaction={(tx) => {
              onClose();
              onSelectTransaction(tx);
            }}
            limitDisplay={0} // Show all
          />
        </div>
      </div>
    </div>
  );
};

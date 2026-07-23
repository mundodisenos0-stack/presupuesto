import React, { useState } from 'react';
import { Search, Trash2, ArrowUpRight, ArrowDownLeft, X, Filter } from 'lucide-react';
import { CategoryId, Transaction } from '../types';
import { CATEGORIES, formatCOP } from '../utils/formatters';

interface RecentMovementsProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onOpenAddExpense: () => void;
  onSelectTransaction?: (tx: Transaction) => void;
  onViewAllClick?: () => void;
  limitDisplay?: number;
}

export const RecentMovements: React.FC<RecentMovementsProps> = ({
  transactions,
  onDeleteTransaction,
  onOpenAddExpense,
  onSelectTransaction,
  onViewAllClick,
  limitDisplay = 5,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [isViewAllOpen, setIsViewAllOpen] = useState(false);

  // Filter logic
  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      tx.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.note && tx.note.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  // Display limit for home screen
  const displayed = limitDisplay === 0 || isViewAllOpen ? filtered : filtered.slice(0, limitDisplay);

  return (
    <div className="bg-[#0f1422] rounded-[28px] p-6 sm:p-8 border border-[#1d273c] shadow-2xl text-white flex flex-col justify-between h-full">
      <div>
        {/* SECTION HEADER */}
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-white text-base sm:text-lg tracking-tight">
              Últimos movimientos
            </h3>
            <span className="bg-[#1c2842] text-blue-400 font-bold px-2.5 py-0.5 rounded-full text-xs border border-blue-900/40">
              {transactions.length}
            </span>
          </div>

          <button
            onClick={() => {
              if (onViewAllClick) onViewAllClick();
              else setIsViewAllOpen(!isViewAllOpen);
            }}
            className="text-xs text-blue-400 font-bold cursor-pointer hover:underline"
          >
            {isViewAllOpen ? 'Ver menos' : 'Ver todo'}
          </button>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-5 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Buscar movimiento, tienda o servicio..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#182030] border border-[#25324c] rounded-2xl pl-10 pr-8 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition-colors cursor-pointer ${
                typeFilter === 'all'
                  ? 'bg-[#283754] text-white shadow-xs'
                  : 'bg-[#182030] border border-[#25324c] text-slate-300 hover:bg-[#222e46]'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setTypeFilter('expense')}
              className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1 ${
                typeFilter === 'expense'
                  ? 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                  : 'bg-[#182030] border border-[#25324c] text-slate-300 hover:bg-[#222e46]'
              }`}
            >
              <ArrowUpRight className="w-3 h-3 text-rose-400" /> Gastos
            </button>
            <button
              onClick={() => setTypeFilter('income')}
              className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1 ${
                typeFilter === 'income'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                  : 'bg-[#182030] border border-[#25324c] text-slate-300 hover:bg-[#222e46]'
              }`}
            >
              <ArrowDownLeft className="w-3 h-3 text-emerald-400" /> Ingresos
            </button>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
              className="bg-[#182030] border border-[#25324c] text-slate-300 text-[11px] rounded-full px-2.5 py-1 font-semibold focus:outline-none cursor-pointer hover:bg-[#222e46]"
            >
              <option value="all">Categorías</option>
              {Object.values(CATEGORIES).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* MOVEMENTS LIST */}
        <div className="space-y-3">
          {displayed.length === 0 ? (
            <div className="bg-[#182030] p-8 rounded-2xl border border-[#25324c] text-center text-slate-400">
              <Filter className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
              <p className="text-xs font-bold text-slate-300">No se encontraron movimientos</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Ajusta la búsqueda o registra un nuevo movimiento.
              </p>
              <button
                onClick={onOpenAddExpense}
                className="mt-3 text-xs bg-blue-600 text-white px-3.5 py-2 rounded-xl font-bold hover:bg-blue-500 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-md shadow-blue-600/30"
              >
                + Agregar Gasto
              </button>
            </div>
          ) : (
            displayed.map((tx) => {
              const categoryObj = CATEGORIES[tx.category] || CATEGORIES.otros;
              const isExpense = tx.type === 'expense';
              const displayIcon = !isExpense ? '💰' : categoryObj.icon;

              return (
                <div
                  key={tx.id}
                  onClick={() => onSelectTransaction && onSelectTransaction(tx)}
                  className="p-3.5 rounded-2xl bg-[#182030]/90 border border-[#25324c]/80 hover:bg-[#222e46] hover:border-blue-500/40 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-2">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 shadow-inner group-hover:scale-105 transition-transform border ${
                        !isExpense
                          ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-300'
                          : 'bg-[#222e46] border-[#2c3d5c]'
                      }`}
                    >
                      {displayIcon}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-white text-sm tracking-tight truncate group-hover:text-blue-300 transition-colors">
                        {tx.title}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5 truncate">
                        <span>{tx.formattedDateDisplay || tx.date}</span>
                        {!isExpense && (
                          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800/60 px-1.5 py-0.2 rounded-md font-bold">
                            Ingreso
                          </span>
                        )}
                        <span className="text-[10px] text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity font-semibold ml-1">
                          • Ver detalle →
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <p
                        className={`font-extrabold text-sm ${
                          isExpense ? 'text-white' : 'text-emerald-400'
                        }`}
                      >
                        {isExpense ? `- ${formatCOP(Math.abs(tx.amount))}` : `+ ${formatCOP(tx.amount)}`}
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTransaction(tx.id);
                      }}
                      title="Eliminar registro"
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-400 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {!isViewAllOpen && filtered.length > 5 && (
          <div className="text-center mt-3">
            <button
              onClick={() => setIsViewAllOpen(true)}
              className="text-xs text-slate-300 hover:text-white font-semibold py-2.5 px-4 bg-[#182030] hover:bg-[#222e46] border border-[#25324c] rounded-2xl transition-colors cursor-pointer w-full"
            >
              Mostrar {filtered.length - 5} movimientos más...
            </button>
          </div>
        )}
      </div>

      {/* QUICK ADD BUTTON AT BOTTOM OF SIDEBAR */}
      <div className="mt-6 pt-4 border-t border-[#1e283a]">
        <button
          onClick={onOpenAddExpense}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-blue-600/30 transition-all active:scale-[0.98] cursor-pointer text-sm"
        >
          + Nuevo Gasto
        </button>
      </div>
    </div>
  );
};

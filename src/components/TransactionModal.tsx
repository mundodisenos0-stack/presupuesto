import React, { useState } from 'react';
import { X, ArrowUpRight, ArrowDownLeft, Zap } from 'lucide-react';
import { CategoryId, PaymentMethod, QuickPreset, Transaction } from '../types';
import { CATEGORIES, formatDateSpanish, formatCOP } from '../utils/formatters';
import { COLOMBIAN_PRESETS } from '../data/initialData';

interface TransactionModalProps {
  isOpen: boolean;
  defaultType?: 'expense' | 'income';
  onClose: () => void;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  defaultType = 'expense',
  onClose,
  onAddTransaction,
}) => {
  if (!isOpen) return null;

  const [type, setType] = useState<'expense' | 'income'>(defaultType);
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<CategoryId>(
    defaultType === 'expense' ? 'alimentacion' : 'ingresos'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Nequi');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  const handleApplyPreset = (preset: QuickPreset) => {
    setTitle(preset.title);
    setAmountStr(preset.amount.toString());
    setCategory(preset.category);
    setType('expense');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amountStr.replace(/[^0-9]/g, ''));
    if (!title.trim() || isNaN(numericAmount) || numericAmount <= 0) {
      alert('Por favor ingresa un concepto y un monto válido en pesos (COP).');
      return;
    }

    onAddTransaction({
      title: title.trim(),
      amount: type === 'expense' ? -numericAmount : numericAmount,
      type,
      category,
      paymentMethod,
      date,
      formattedDateDisplay: formatDateSpanish(date),
      note: note.trim() || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-[#131825] w-full max-w-md rounded-3xl p-6 shadow-2xl border border-[#1e283d] text-white my-8">
        {/* MODAL HEADER */}
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold text-white">
            {type === 'expense' ? 'Registrar Nuevo Gasto' : 'Registrar Nuevo Ingreso'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-[#182030] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TYPE SWITCHER */}
        <div className="flex bg-[#182030] border border-[#25324c] p-1 rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => {
              setType('expense');
              if (category === 'ingresos') setCategory('alimentacion');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              type === 'expense'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" /> Gasto
          </button>
          <button
            type="button"
            onClick={() => {
              setType('income');
              setCategory('ingresos');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              type === 'income'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" /> Ingreso
          </button>
        </div>

        {/* COLOMBIAN QUICK PRESETS */}
        {type === 'expense' && (
          <div className="mb-5">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" /> Plantillas rápidas colombianas
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {COLOMBIAN_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="bg-[#182030] hover:bg-[#222e46] border border-[#25324c] text-slate-200 px-2.5 py-1.5 rounded-xl text-xs whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>{preset.icon}</span>
                  <span className="font-semibold">{preset.title}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    (${formatCOP(preset.amount)})
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* TITLE / CONCEPTO */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Concepto / Nombre
            </label>
            <input
              type="text"
              required
              placeholder={
                type === 'expense'
                  ? 'Ej: Almuerzo Corrientazo, Enel, Mercado'
                  : 'Ej: Quincena, Honorarios, Venta'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#182030] border border-[#25324c] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* MONTO COP */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Valor (Pesos Colombianos - COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-400">$</span>
              <input
                type="number"
                required
                min="100"
                step="100"
                placeholder="Ej: 22000"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="w-full bg-[#182030] border border-[#25324c] rounded-xl pl-8 pr-12 py-2.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-semibold">
                COP
              </span>
            </div>
            {amountStr && !isNaN(Number(amountStr)) && (
              <p className="text-[11px] text-blue-400 font-medium mt-1">
                = {formatCOP(Number(amountStr))} COP
              </p>
            )}
          </div>

          {/* CATEGORY */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Categoría</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className="w-full bg-[#182030] border border-[#25324c] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
            >
              {Object.values(CATEGORIES).map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#131825] text-white">
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* PAYMENT METHOD & DATE GRID */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Medio de pago
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full bg-[#182030] border border-[#25324c] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
              >
                <option value="Nequi" className="bg-[#131825]">🟣 Nequi</option>
                <option value="Daviplata" className="bg-[#131825]">🔴 Daviplata</option>
                <option value="Tarjeta" className="bg-[#131825]">💳 Tarjeta Deb/Cred</option>
                <option value="Efectivo" className="bg-[#131825]">💵 Efectivo</option>
                <option value="Transferencia" className="bg-[#131825]">🏦 Transferencia</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Fecha</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#182030] border border-[#25324c] rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
              />
            </div>
          </div>

          {/* NOTE */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Nota / Detalle adicional (opcional)
            </label>
            <input
              type="text"
              placeholder="Ej: Pago con descuento o reembolso"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-[#182030] border border-[#25324c] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* SUBMIT BUTTON */}
          <div className="pt-2">
            <button
              type="submit"
              className={`w-full py-3 rounded-2xl text-white font-bold text-sm shadow-md transition-all active:scale-[0.99] cursor-pointer ${
                type === 'expense'
                  ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-900/30'
                  : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30'
              }`}
            >
              Guardar {type === 'expense' ? 'Gasto' : 'Ingreso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

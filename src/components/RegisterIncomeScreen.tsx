import React, { useState } from 'react';
import {
  DollarSign,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Calendar,
  CreditCard,
  Tag,
  FileText,
  Sparkles,
  ShieldCheck,
  Building2,
  Wallet,
} from 'lucide-react';
import { PaymentMethod, Transaction } from '../types';
import { formatCOP } from '../utils/formatters';

interface RegisterIncomeScreenProps {
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onSuccess: () => void;
  onCancel: () => void;
}

const INCOME_PRESETS = [
  { label: '💼 Salario', description: 'Salario Mensual' },
  { label: '💻 Freelance', description: 'Trabajo Freelance' },
  { label: '💻 Venta computador', description: 'Venta de computador' },
  { label: '🎁 Bonificación', description: 'Bonificación de desempeño' },
  { label: '🔄 Reembolso', description: 'Reembolso de gastos' },
];

const INCOME_CATEGORIES = [
  'Salario',
  'Trabajo independiente',
  'Negocio',
  'Inversiones',
  'Regalo',
  'Bonificación',
  'Reembolso',
  'Otro',
];

const PAYMENT_METHODS: PaymentMethod[] = ['Transferencia', 'Efectivo', 'Nequi', 'Daviplata', 'Tarjeta'];

export const RegisterIncomeScreen: React.FC<RegisterIncomeScreenProps> = ({
  onAddTransaction,
  onSuccess,
  onCancel,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Salario');
  const [date, setDate] = useState(todayStr);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transferencia');
  const [observations, setObservations] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccessFeedback, setIsSuccessFeedback] = useState(false);

  // Quick preset click handler
  const handleApplyPreset = (preset: typeof INCOME_PRESETS[0]) => {
    setDescription(preset.description);
    if (preset.description.toLowerCase().includes('salario')) setCategory('Salario');
    else if (preset.description.toLowerCase().includes('freelance')) setCategory('Trabajo independiente');
    else if (preset.description.toLowerCase().includes('bonificación')) setCategory('Bonificación');
    else if (preset.description.toLowerCase().includes('reembolso')) setCategory('Reembolso');
    else setCategory('Otro');
    setErrorMsg('');
  };

  // Submit & Validation handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Validation 1: Description required
    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setErrorMsg('Por favor ingresa una descripción para el ingreso (ej. Salario, Freelance, Venta de computador).');
      return;
    }

    // Validation 2: Amount numeric and > 0
    const numericAmount = parseFloat(amountStr);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg('El valor del ingreso debe ser un número positivo mayor que cero ($0 COP).');
      return;
    }

    // Validation passed!
    const newTxPayload: Omit<Transaction, 'id'> = {
      title: trimmedDesc,
      amount: Math.abs(numericAmount), // Positive amount increases available budget
      type: 'income',
      category: 'ingresos',
      date: date || todayStr,
      formattedDateDisplay: `${date || 'Hoy'} • Ingreso (${category})`,
      paymentMethod,
      note: observations.trim()
        ? `[${category}] ${observations.trim()}`
        : `Ingreso registrado (${category}) vía ${paymentMethod}`,
    };

    onAddTransaction(newTxPayload);

    // Show success feedback UI
    setIsSuccessFeedback(true);
    setTimeout(() => {
      setIsSuccessFeedback(false);
      onSuccess();
    }, 1200);
  };

  const parsedAmount = parseFloat(amountStr);
  const isValidAmount = !isNaN(parsedAmount) && parsedAmount > 0;

  return (
    <div className="max-w-2xl mx-auto animate-fadeIn">
      {/* HEADER & TOP BAR */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 bg-[#182030] hover:bg-[#222e46] border border-[#25324c] px-4 py-2 rounded-2xl text-xs font-bold text-slate-200 transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-blue-400" />
          <span>Volver al Dashboard</span>
        </button>

        <div className="flex items-center gap-2 bg-emerald-950/80 border border-emerald-800/60 px-3.5 py-1.5 rounded-full text-xs font-bold text-emerald-300">
          <Wallet className="w-3.5 h-3.5 text-emerald-400" />
          <span>Actualiza tu Presupuesto Disponible</span>
        </div>
      </div>

      {/* FORM CONTAINER CARD */}
      <div className="bg-[#131825] border border-[#1e283d] rounded-[28px] p-6 sm:p-8 shadow-2xl text-white relative">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#5B3DF5]/20 border border-[#5B3DF5]/40 flex items-center justify-center text-white shrink-0 shadow-lg shadow-[#5B3DF5]/20">
            <DollarSign className="w-6 h-6 text-[#7d63ff]" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Registrar Nuevo Ingreso
            </h2>
            <p className="text-xs text-slate-400">
              Registra cualquier dinero recibido durante el mes para sumar automáticamente a tu saldo disponible.
            </p>
          </div>
        </div>

        {/* SUCCESS FEEDBACK OVERLAY */}
        {isSuccessFeedback ? (
          <div className="bg-emerald-950/90 border border-emerald-800 p-8 rounded-2xl text-center my-6 animate-scaleIn">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-3 animate-bounce" />
            <h3 className="text-2xl font-black text-white">✅ Ingreso registrado correctamente.</h3>
            <p className="text-sm text-emerald-300 mt-2 font-medium">
              Se han sumado <span className="font-bold underline">{formatCOP(parsedAmount)} COP</span> a tu presupuesto disponible.
            </p>
            <p className="text-xs text-slate-400 mt-3">Redirigiendo al Dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* ERROR ALERT IF VALIDATION FAILS */}
            {errorMsg && (
              <div className="bg-rose-950/90 border border-rose-800 p-4 rounded-2xl flex items-start gap-3 text-xs text-rose-200 animate-shake">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-rose-300">Validación de Ingreso</p>
                  <p className="mt-0.5 text-slate-200 font-medium">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* QUICK PRESETS CHIPS */}
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Plantillas Rápidas de Descripción
              </p>
              <div className="flex flex-wrap gap-2">
                {INCOME_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="bg-[#182030] hover:bg-[#222e46] border border-[#25324c] hover:border-[#5B3DF5]/60 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 1. VALOR DEL INGRESO (OBLIGATORIO) */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                💰 Valor del Ingreso (Obligatorio) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-emerald-400 font-extrabold text-lg">$</span>
                <input
                  type="number"
                  step="1000"
                  placeholder="Ej: 850000"
                  value={amountStr}
                  onChange={(e) => {
                    setAmountStr(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-[#182030] border border-[#25324c] focus:border-[#5B3DF5] rounded-2xl pl-9 pr-16 py-3.5 text-xl font-black text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]/40 transition-all"
                  required
                />
                <span className="absolute right-4 top-4 text-xs text-slate-400 font-bold uppercase">
                  COP
                </span>
              </div>
              {/* LIVE COP CURRENCY FORMATTER PREVIEW */}
              {isValidAmount ? (
                <div className="mt-2 bg-emerald-950/60 border border-emerald-800/60 p-2.5 rounded-xl flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Formato Moneda Colombiana:</span>
                  <span className="text-emerald-400 font-black text-sm">
                    + {formatCOP(parsedAmount)} COP
                  </span>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 mt-1 pl-1">
                  Ingresa el valor numérico en pesos colombianos (ej: 850000 para $850.000).
                </p>
              )}
            </div>

            {/* 2. DESCRIPCIÓN */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                📝 Descripción / Concepto del Ingreso *
              </label>
              <input
                type="text"
                placeholder="Ej: Salario, Freelance, Venta de computador, Bonificación..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="w-full bg-[#182030] border border-[#25324c] focus:border-[#5B3DF5] rounded-2xl px-4 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]/30 transition-all"
                required
              />
            </div>

            {/* 3. CATEGORÍA Y MEDIO DE PAGO (2-COLUMN GRID) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* CATEGORÍA */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  📂 Categoría
                </label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#182030] border border-[#25324c] focus:border-[#5B3DF5] rounded-2xl px-4 py-3 text-xs font-bold text-white focus:outline-none cursor-pointer appearance-none"
                  >
                    {INCOME_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#131825] text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Tag className="w-4 h-4 text-slate-400 absolute right-4 top-3.5 pointer-events-none" />
                </div>
              </div>

              {/* MEDIO DE PAGO */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  🏦 Medio de Pago
                </label>
                <div className="relative">
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-[#182030] border border-[#25324c] focus:border-[#5B3DF5] rounded-2xl px-4 py-3 text-xs font-bold text-white focus:outline-none cursor-pointer appearance-none"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method} className="bg-[#131825] text-white">
                        {method}
                      </option>
                    ))}
                  </select>
                  <CreditCard className="w-4 h-4 text-slate-400 absolute right-4 top-3.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* 4. FECHA DEL INGRESO */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                📅 Fecha del Ingreso
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#182030] border border-[#25324c] focus:border-[#5B3DF5] rounded-2xl px-4 py-3 text-xs font-bold text-white focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            {/* 5. OBSERVACIONES (OPCIONAL) */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                📝 Observaciones (Opcional)
              </label>
              <textarea
                rows={3}
                placeholder="Escribe aquí cualquier nota adicional sobre este ingreso..."
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                className="w-full bg-[#182030] border border-[#25324c] focus:border-[#5B3DF5] rounded-2xl p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]/30 transition-all resize-none"
              />
            </div>

            {/* ACTION BUTTONS (GUARDAR INGRESO & CANCELAR) */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="submit"
                className="w-full bg-[#5B3DF5] hover:bg-[#4d32de] text-white font-black py-4 px-6 rounded-2xl shadow-xl shadow-[#5B3DF5]/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer text-sm sm:text-base tracking-tight"
              >
                <ShieldCheck className="w-5 h-5 text-purple-200" />
                <span>Guardar Ingreso</span>
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="w-full bg-[#182030] hover:bg-[#222e46] border border-[#25324c] text-slate-300 font-bold py-4 px-6 rounded-2xl transition-all cursor-pointer text-sm text-center"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

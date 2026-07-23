import React, { useState } from 'react';
import { Zap, Clock, ArrowRight, CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { CategoryId, PaymentMethod, Transaction } from '../types';
import { CATEGORIES, formatCOP } from '../utils/formatters';

interface QuickExpenseScreenProps {
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onSuccess: () => void;
  onCancel: () => void;
}

const QUICK_PRESETS = [
  { icon: '🍔', title: 'Almuerzo Mapal', amount: 22099, category: 'alimentacion' as CategoryId, method: 'Nequi' as PaymentMethod },
  { icon: '🚌', title: 'Recarga TuLlave', amount: 15000, category: 'transporte' as CategoryId, method: 'Efectivo' as PaymentMethod },
  { icon: '☕', title: 'Café & Snack', amount: 8500, category: 'alimentacion' as CategoryId, method: 'Nequi' as PaymentMethod },
  { icon: '🛒', title: 'Mercado D1', amount: 65000, category: 'alimentacion' as CategoryId, method: 'Tarjeta' as PaymentMethod },
  { icon: '🍿', title: 'Entradas Cine', amount: 45000, category: 'entretenimiento' as CategoryId, method: 'Daviplata' as PaymentMethod },
  { icon: '⚡', title: 'Factura Servicios', amount: 145000, category: 'servicios' as CategoryId, method: 'Transferencia' as PaymentMethod },
];

export const QuickExpenseScreen: React.FC<QuickExpenseScreenProps> = ({
  onAddTransaction,
  onSuccess,
  onCancel,
}) => {
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<CategoryId>('alimentacion');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Nequi');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccessFeedback, setIsSuccessFeedback] = useState(false);

  // Apply quick 1-tap preset
  const handleApplyPreset = (preset: typeof QUICK_PRESETS[0]) => {
    setTitle(preset.title);
    setAmountStr(preset.amount.toString());
    setCategory(preset.category);
    setPaymentMethod(preset.method);
    setErrorMsg('');
  };

  // Form submit handler with strict verification
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // 1. VERIFICATION: Title clean check
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg('Por favor ingresa un concepto o nombre para el gasto (ej. Almuerzo, Mercado, Cine).');
      return;

    }

    // 2. VERIFICATION: Numeric amount check
    const numericAmount = parseFloat(amountStr);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Por favor ingresa un monto mayor a $0 COP.');
      return;

    }

    // Verification passed! Construct payload
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Store as negative for expense
    const newTxPayload: Omit<Transaction, 'id'> = {
      title: trimmedTitle,
      amount: -Math.abs(numericAmount),
      type: 'expense',
      category,
      date: todayStr,
      formattedDateDisplay: `Hoy • ${CATEGORIES[category].name} • ${paymentMethod}`,
      paymentMethod,
      note: note.trim() || `${paymentMethod} (registrado en <30s)`,
    };

    // Insert into React state
    onAddTransaction(newTxPayload);

    // Show success feedback
    setIsSuccessFeedback(true);
    setTimeout(() => {
      setIsSuccessFeedback(false);
      onSuccess(); // Redirects to Dashboard
    }, 1100);
  };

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

        <div className="flex items-center gap-2 bg-amber-950/80 border border-amber-800/60 px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-300">
          <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Registro en &lt; 30 segundos</span>
        </div>
      </div>

      {/* FORM CONTAINER CARD */}
      <div className="bg-[#131825] border border-[#1e283d] rounded-[28px] p-6 sm:p-8 shadow-2xl text-white relative">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400 font-bold shrink-0">
            <Zap className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Registrar Nuevo Gasto
            </h2>
            <p className="text-xs text-slate-400">
              ¿Acabas de pagar? Registra los datos rápidamente para mantener tu presupuesto al día.
            </p>
          </div>
        </div>

        {/* SUCCESS FEEDBACK overlay */}
        {isSuccessFeedback ? (
          <div className="bg-emerald-950/90 border border-emerald-800 p-8 rounded-2xl text-center my-6 animate-scaleIn">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto mb-3 animate-bounce" />
            <h3 className="text-xl font-black text-white">¡Gasto Guardado Correctamente!</h3>
            <p className="text-sm text-emerald-300 mt-1">
              Verificado e insertado en tu Dashboard en menos de 30 segundos. Redirigiendo...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* ERROR ALERT IF VERIFICATION FAILS */}
            {errorMsg && (
              <div className="bg-rose-950/90 border border-rose-800 p-3.5 rounded-2xl flex items-start gap-3 text-xs text-rose-200 animate-shake">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Verificación Requerida</p>
                  <p className="mt-0.5">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* PRESETS CHIPS */}
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" /> Plantillas 1-Tap (Llenado instantáneo)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {QUICK_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="bg-[#182030] hover:bg-[#222e46] border border-[#25324c] hover:border-blue-500/50 p-2.5 rounded-xl text-left transition-all cursor-pointer flex items-center gap-2 group"
                  >
                    <span className="text-lg group-hover:scale-110 transition-transform">{preset.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{preset.title}</p>
                      <p className="text-[10px] text-blue-400 font-semibold">{formatCOP(preset.amount)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* MONTO FIELD */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Monto del Gasto (COP) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-slate-400 font-bold">$</span>
                <input
                  type="number"
                  step="500"
                  placeholder="Ej: 22099"
                  value={amountStr}
                  onChange={(e) => {
                    setAmountStr(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-[#182030] border border-[#25324c] focus:border-blue-500 rounded-2xl pl-9 pr-14 py-3 text-lg font-black text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                />
                <span className="absolute right-4 top-3.5 text-xs text-slate-400 font-bold">
                  COP
                </span>
              </div>
              {amountStr && !isNaN(Number(amountStr)) && Number(amountStr) > 0 && (
                <p className="text-xs text-emerald-400 font-bold mt-1 pl-1">
                  Valor verificado: {formatCOP(Number(amountStr))} COP
                </p>
              )}
            </div>

            {/* CONCEPTO / TITULO FIELD */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Concepto / Establecimiento *
              </label>
              <input
                type="text"
                placeholder="Ej: Mapal Gourmet, Transmilenio, Tienda D1"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="w-full bg-[#182030] border border-[#25324c] focus:border-blue-500 rounded-2xl px-4 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
              />
            </div>

            {/* CATEGORIA & MEDIO DE PAGO GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Categoría
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryId)}
                  className="w-full bg-[#182030] border border-[#25324c] focus:border-blue-500 rounded-2xl px-4 py-3 text-xs font-bold text-white focus:outline-none cursor-pointer"
                >
                  {Object.values(CATEGORIES).map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-[#131825] text-white">
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Medio de Pago
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-[#182030] border border-[#25324c] focus:border-blue-500 rounded-2xl px-4 py-3 text-xs font-bold text-white focus:outline-none cursor-pointer"
                >
                  <option value="Nequi" className="bg-[#131825]">🟣 Nequi</option>
                  <option value="Daviplata" className="bg-[#131825]">🔴 Daviplata</option>
                  <option value="Tarjeta" className="bg-[#131825]">💳 Tarjeta Débito/Crédito</option>
                  <option value="Efectivo" className="bg-[#131825]">💵 Efectivo</option>
                  <option value="Transferencia" className="bg-[#131825]">🏦 Transferencia PSE</option>
                </select>
              </div>
            </div>

            {/* NOTA OPCIONAL */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Detalle / Nota opcional
              </label>
              <input
                type="text"
                placeholder="Ej: Pago con descuento o código QR"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-[#182030] border border-[#25324c] focus:border-blue-500 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            {/* VERIFICATION & SAVE BUTTON */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold py-4 px-6 rounded-2xl shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer text-sm sm:text-base tracking-tight"
              >
                <ShieldCheck className="w-5 h-5 text-blue-200" />
                <span>Verificar y Guardar Gasto</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-[11px] text-center text-slate-400 mt-2">
                Inserta automáticamente en las métricas del Dashboard sin requerir base de datos.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

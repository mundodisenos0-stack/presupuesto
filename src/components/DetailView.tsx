import React from 'react';
import { ArrowLeft, Edit3, Calendar, CreditCard, Tag, FileText, CheckCircle2, MapPin, Building, ShieldCheck } from 'lucide-react';
import { Transaction } from '../types';
import { CATEGORIES, formatCOP } from '../utils/formatters';

interface DetailViewProps {
  transaction: Transaction | null;
  onBack: () => void;
}

export const DetailView: React.FC<DetailViewProps> = ({ transaction, onBack }) => {
  // Fallback demo transaction if none selected
  const tx: Transaction = transaction || {
    id: 'tx-demo',
    title: 'Mapal Gourmet (en línea)',
    amount: -22099,
    type: 'expense',
    category: 'alimentacion',
    date: '2024-07-20',
    formattedDateDisplay: 'Hoy • 1:15 PM • Alimentación',
    paymentMethod: 'Nequi',
    note: 'Pago exprés con código QR Nequi en restaurante',
  };

  const isExpense = tx.type === 'expense';
  const categoryObj = CATEGORIES[tx.category] || CATEGORIES.otros;

  const handleEditClick = () => {
    alert('Modo de edición no habilitado en esta versión de demostración.');
  };

  return (
    <div className="max-w-3xl mx-auto animate-fadeIn">
      {/* HEADER WITH BACK BUTTON & DISABLE EDIT BUTTON */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 bg-[#182030] hover:bg-[#222e46] border border-[#25324c] px-4 py-2 rounded-2xl text-xs font-bold text-slate-200 transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-blue-400" />
          <span>Volver</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider hidden sm:inline">
            Vista de Detalle
          </span>
          <button
            onClick={handleEditClick}
            className="flex items-center gap-1.5 bg-[#182030] opacity-75 hover:opacity-100 border border-[#25324c] px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-400 transition-all cursor-pointer"
            title="Botón de edición sin funcionalidad"
          >
            <Edit3 className="w-3.5 h-3.5 text-slate-400" />
            <span>Editar</span>
          </button>
        </div>
      </div>

      {/* MAIN CARD DETAIL */}
      <div className="bg-[#131825] border border-[#1e283d] rounded-[28px] p-6 sm:p-8 shadow-2xl text-white relative overflow-hidden">
        {/* Decorative Top Accent */}
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 ${
            isExpense ? 'bg-gradient-to-r from-rose-500 to-amber-500' : 'bg-gradient-to-r from-emerald-500 to-blue-500'
          }`}
        />

        {/* TOP ROW: ICON & AMOUNT */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1e283d]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[#182030] border border-[#25324c] rounded-2xl flex items-center justify-center text-3xl shadow-inner shrink-0">
              {categoryObj.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-[#182030] text-blue-400 border border-[#25324c] px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                  {categoryObj.name}
                </span>
                <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Verificado
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {tx.title}
              </h2>
            </div>
          </div>

          <div className="sm:text-right bg-[#182030]/60 border border-[#25324c]/60 p-4 rounded-2xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">
              Monto Transacción
            </span>
            <p className={`text-2xl sm:text-3xl font-black ${isExpense ? 'text-rose-400' : 'text-emerald-400'}`}>
              {isExpense ? `- ${formatCOP(Math.abs(tx.amount))}` : `+ ${formatCOP(tx.amount)}`}
              <span className="text-xs font-semibold text-slate-400 ml-1.5">COP</span>
            </p>
          </div>
        </div>

        {/* DETAILS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6">
          {/* Fecha y Hora */}
          <div className="bg-[#182030] border border-[#25324c] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2.5 bg-[#222e46] rounded-xl text-blue-400 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fecha y Hora</p>
              <p className="text-sm font-bold text-white mt-0.5">{tx.formattedDateDisplay || tx.date}</p>
              <p className="text-xs text-slate-400">Registrado en Colombia (COT)</p>
            </div>
          </div>

          {/* Medio de Pago */}
          <div className="bg-[#182030] border border-[#25324c] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2.5 bg-[#222e46] rounded-xl text-amber-400 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Medio de Pago</p>
              <p className="text-sm font-bold text-white mt-0.5">{tx.paymentMethod || 'Nequi'}</p>
              <p className="text-xs text-slate-400">Billetera Digital / Débito</p>
            </div>
          </div>

          {/* Categoría */}
          <div className="bg-[#182030] border border-[#25324c] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2.5 bg-[#222e46] rounded-xl text-emerald-400 shrink-0">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clasificación</p>
              <p className="text-sm font-bold text-white mt-0.5">{categoryObj.name}</p>
              <p className="text-xs text-slate-400">Gasto variable mensual</p>
            </div>
          </div>

          {/* Ubicación / Ciudad */}
          <div className="bg-[#182030] border border-[#25324c] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2.5 bg-[#222e46] rounded-xl text-rose-400 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ubicación</p>
              <p className="text-sm font-bold text-white mt-0.5">Bogotá D.C., Colombia</p>
              <p className="text-xs text-slate-400">Comercio presencial/online</p>
            </div>
          </div>
        </div>

        {/* DETALLE Y NOTAS ADICIONALES */}
        <div className="bg-[#182030] border border-[#25324c] rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-slate-300">
            <FileText className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-wider">Nota o Detalle Adicional</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed font-medium pl-6">
            {tx.note || 'Sin notas adicionales registradas.'}
          </p>
        </div>

        {/* SECURITY FOOTER */}
        <div className="mt-6 pt-4 border-t border-[#1e283d] flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>ID Ref: <span className="font-mono text-slate-300">{tx.id}</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Building className="w-3.5 h-3.5 text-slate-500" />
            <span>Presupuesto Mensual • Registros Locales</span>
          </div>
        </div>
      </div>
    </div>
  );
};

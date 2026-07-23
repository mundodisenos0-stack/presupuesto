import React from 'react';
import { X, Sparkles, Target, Landmark, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface FinancialTipsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FinancialTipsModal: React.FC<FinancialTipsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-[#131825] w-full max-w-md rounded-3xl p-6 shadow-2xl border border-[#1e283d] text-white my-8">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-950/80 border border-amber-800/60 rounded-xl text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Consejos Financieros Colombianos
              </h3>
              <p className="text-[11px] text-slate-400">Estrategias para optimizar tu quincena</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-[#182030] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-slate-300">
          {/* Tip 1 */}
          <div className="bg-blue-950/40 border border-blue-900/60 rounded-2xl p-3.5 space-y-1">
            <h4 className="font-bold text-blue-300 text-sm flex items-center gap-1.5">
              <Target className="w-4 h-4 text-blue-400" />
              La Regla 50/30/20 Adaptada en COP
            </h4>
            <p className="leading-relaxed">
              <strong className="text-white">50% Necesidades:</strong> Arriendo, servicios (Enel, EPM, ETB), mercado D1/Ara
              y transporte Transmilenio.
            </p>
            <p className="leading-relaxed">
              <strong className="text-white">30% Gustos:</strong> Salidas a restaurante, cine o ropa.
            </p>
            <p className="leading-relaxed">
              <strong className="text-white">20% Ahorro:</strong> Bolsillos Nequi, Daviplata o Lulo Bank.
            </p>
          </div>

          {/* Tip 2 */}
          <div className="bg-emerald-950/40 border border-emerald-900/60 rounded-2xl p-3.5 space-y-1">
            <h4 className="font-bold text-emerald-300 text-sm flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-emerald-400" />
              Optimización del 4x1000
            </h4>
            <p className="leading-relaxed">
              Marca tu cuenta de nómina o billetera digital principal (Nequi/Daviplata) como
              <strong className="text-white"> exenta del 4x1000</strong> ante tu entidad para evitar el cobro por
              movimientos hasta $16,4 millones de pesos mensuales.
            </p>
          </div>

          {/* Tip 3 */}
          <div className="bg-[#182030] border border-[#25324c] rounded-2xl p-3.5 space-y-1">
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Estrategia para la Quincena
            </h4>
            <ul className="space-y-1.5 pl-1">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span>Paga los servicios fijos tan pronto recibas la quincena.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span>Separa el saldo de transporte (TuLlave/Gasolina) en un bolsillo aparte.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span>Evita las compras impulsivas a más de 1 cuota en tarjeta de crédito.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-2xl transition-colors cursor-pointer shadow-md shadow-blue-600/30"
          >
            Entendido, volver a Mi Presupuesto
          </button>
        </div>
      </div>
    </div>
  );
};

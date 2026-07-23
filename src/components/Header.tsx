import React from 'react';
import { Wallet, Moon, Bell, ChevronDown, Sparkles, RotateCcw, Bot } from 'lucide-react';

interface HeaderProps {
  monthName: string;
  currentView: 'dashboard' | 'movimientos' | 'detalle' | 'registrar' | 'registrar_ingreso';
  onSelectView: (view: 'dashboard' | 'movimientos' | 'detalle' | 'registrar' | 'registrar_ingreso') => void;
  onResetData: () => void;
  onOpenTips: () => void;
  onOpenAssistant: () => void;
  hasExpenses: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  monthName,
  currentView,
  onSelectView,
  onResetData,
  onOpenTips,
  onOpenAssistant,
  hasExpenses,
}) => {
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard' },
    { id: 'movimientos' as const, label: 'Movimientos' },
    { id: 'detalle' as const, label: 'Detalle' },
    { id: 'registrar' as const, label: '+ Gasto (<30s)' },
    { id: 'registrar_ingreso' as const, label: '+ Ingreso' },
  ];

  return (
    <header className="mb-6 bg-[#0f1422] border border-[#1d273c] rounded-2xl px-5 py-3.5 shadow-xl flex items-center justify-between gap-4 text-white flex-wrap transition-all">
      {/* LEFT: LOGO & APP TITLE */}
      <div
        onClick={() => onSelectView('dashboard')}
        className="flex items-center gap-3 shrink-0 cursor-pointer group"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/30 group-hover:scale-105 transition-transform">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-black tracking-tight text-white group-hover:text-blue-400 transition-colors">
            Mi Presupuesto Mensual
          </h1>
          <p className="text-[11px] text-slate-400 font-medium">
            {monthName} • {hasExpenses ? 'Con datos registrados' : 'Versión inicial vacía'}
          </p>
        </div>
      </div>

      {/* CENTER: 5 SCREEN NAVIGATION PILLS */}
      <nav className="flex items-center gap-1.5 bg-[#161d2d] border border-[#222e45] p-1.5 rounded-2xl text-xs overflow-x-auto scrollbar-none max-w-full">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          const isRegistrarGasto = item.id === 'registrar';
          const isRegistrarIngreso = item.id === 'registrar_ingreso';

          let buttonStyle = 'text-slate-400 hover:text-slate-200 hover:bg-[#1f2a3e]/50';

          if (isActive) {
            if (isRegistrarGasto) {
              buttonStyle = 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-extrabold';
            } else if (isRegistrarIngreso) {
              buttonStyle = 'bg-[#5B3DF5] text-white shadow-md shadow-[#5B3DF5]/40 font-extrabold';
            } else {
              buttonStyle = 'bg-[#222e45] text-white font-extrabold shadow-xs';
            }
          } else if (isRegistrarGasto) {
            buttonStyle = 'text-amber-400 hover:text-amber-300 font-extrabold bg-amber-950/30 border border-amber-800/40 hover:bg-amber-900/50';
          } else if (isRegistrarIngreso) {
            buttonStyle = 'text-[#b3a3ff] hover:text-white font-extrabold bg-[#5B3DF5]/20 border border-[#5B3DF5]/40 hover:bg-[#5B3DF5]/30';
          }

          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`px-3.5 py-1.5 rounded-xl font-extrabold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${buttonStyle}`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* RIGHT: CONTROLS, AI ASSISTANT & USER AVATAR */}
      <div className="flex items-center gap-2 shrink-0">
        {/* AI Assistant Button */}
        <button
          onClick={onOpenAssistant}
          className="flex items-center gap-1.5 bg-gradient-to-r from-[#5B3DF5] to-indigo-600 hover:from-indigo-600 hover:to-purple-600 text-white px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer shadow-md shadow-[#5B3DF5]/30 active:scale-95"
        >
          <Bot className="w-4 h-4 animate-bounce [animation-duration:2s]" />
          <span>Asistente IA</span>
        </button>

        {/* Quick Tips */}
        <button
          onClick={onOpenTips}
          title="Consejos Financieros"
          className="hidden sm:flex items-center gap-1.5 bg-[#161d2d] hover:bg-[#202c44] border border-[#222e45] px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 transition-all cursor-pointer active:scale-95 shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">Consejos</span>
        </button>

        {/* Reset / Toggle Data */}
        <button
          onClick={onResetData}
          title={hasExpenses ? 'Vaciar gastos para ver estado inicial' : 'Cargar datos de ejemplo'}
          className="flex items-center gap-1 bg-[#161d2d] hover:bg-[#202c44] border border-[#222e45] px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 transition-all cursor-pointer active:scale-95 shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden xl:inline text-[11px]">{hasExpenses ? 'Vaciar' : 'Ejemplo'}</span>
        </button>

        {/* Dark Mode Moon */}
        <button
          title="Modo Oscuro"
          className="w-9 h-9 bg-[#161d2d] hover:bg-[#202c44] border border-[#222e45] rounded-full flex items-center justify-center text-slate-300 transition-all cursor-pointer active:scale-95 shadow-xs"
        >
          <Moon className="w-4 h-4" />
        </button>

        {/* Notification Bell */}
        <button
          title="Notificaciones"
          className="w-9 h-9 bg-[#161d2d] hover:bg-[#202c44] border border-[#222e45] rounded-full flex items-center justify-center text-slate-300 transition-all cursor-pointer active:scale-95 relative shadow-xs"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        </button>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-1.5 pl-1.5 cursor-pointer group">
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
            alt="Usuario"
            className="w-8 h-8 rounded-full border-2 border-amber-300/80 object-cover shadow-sm group-hover:scale-105 transition-transform"
          />
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors" />
        </div>
      </div>
    </header>
  );
};



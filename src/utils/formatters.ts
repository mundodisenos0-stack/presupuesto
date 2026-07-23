import { Category, CategoryId } from '../types';

export const CATEGORIES: Record<CategoryId, Category> = {
  alimentacion: {
    id: 'alimentacion',
    name: 'Alimentación',
    icon: '🍔',
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-200',
  },
  transporte: {
    id: 'transporte',
    name: 'Transporte',
    icon: '🚌',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800',
    borderColor: 'border-blue-200',
  },
  servicios: {
    id: 'servicios',
    name: 'Servicios',
    icon: '💡',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    borderColor: 'border-yellow-200',
  },
  entretenimiento: {
    id: 'entretenimiento',
    name: 'Entretenimiento',
    icon: '🎬',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-800',
    borderColor: 'border-purple-200',
  },
  ropa: {
    id: 'ropa',
    name: 'Ropa & Estilo',
    icon: '👕',
    bgColor: 'bg-emerald-100',
    textColor: 'text-emerald-800',
    borderColor: 'border-emerald-200',
  },
  vivienda: {
    id: 'vivienda',
    name: 'Vivienda & Arriendo',
    icon: '🏠',
    bgColor: 'bg-indigo-100',
    textColor: 'text-indigo-800',
    borderColor: 'border-indigo-200',
  },
  salud: {
    id: 'salud',
    name: 'Salud & Bienestar',
    icon: '🏥',
    bgColor: 'bg-rose-100',
    textColor: 'text-rose-800',
    borderColor: 'border-rose-200',
  },
  educacion: {
    id: 'educacion',
    name: 'Educación & Cursos',
    icon: '🎓',
    bgColor: 'bg-cyan-100',
    textColor: 'text-cyan-800',
    borderColor: 'border-cyan-200',
  },
  ingresos: {
    id: 'ingresos',
    name: 'Ingreso / Salario',
    icon: '💰',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
    borderColor: 'border-green-200',
  },
  otros: {
    id: 'otros',
    name: 'Otros Gastos',
    icon: '📦',
    bgColor: 'bg-slate-100',
    textColor: 'text-slate-800',
    borderColor: 'border-slate-200',
  },
};

/**
 * Formats a number into Colombian Peso string style: $1.349.800
 */
export function formatCOP(amount: number, showDecimals = false): string {
  const absAmount = Math.abs(amount);
  const formatted = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(absAmount);

  // Colombian format output: $ 1.349.800 or $1.349.800
  return formatted.replace(/\s+/g, ' ');
}

export function formatCOPCompact(amount: number): string {
  const absAmount = Math.abs(amount);
  if (absAmount >= 1000000) {
    return `$${(absAmount / 1000000).toFixed(1)}M`;
  } else if (absAmount >= 1000) {
    return `$${(absAmount / 1000).toFixed(0)}k`;
  }
  return `$${absAmount}`;
}

/**
 * Get color scheme based on percentage spent
 */
export function getProgressStyle(percentage: number) {
  if (percentage <= 60) {
    return {
      barBg: 'bg-blue-500',
      badgeBg: 'bg-blue-50 text-blue-600 border border-blue-100',
      text: 'text-blue-600',
      status: 'Presupuesto Bajo Control',
    };
  } else if (percentage <= 85) {
    return {
      barBg: 'bg-amber-500',
      badgeBg: 'bg-amber-50 text-amber-700 border border-amber-100',
      text: 'text-amber-600',
      status: 'Atención: Gastos Moderados',
    };
  } else {
    return {
      barBg: 'bg-rose-500',
      badgeBg: 'bg-rose-50 text-rose-700 border border-rose-100',
      text: 'text-rose-600',
      status: 'Cuidado: Cerca del Límite',
    };
  }
}

export function formatDateSpanish(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const months = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ];

  const day = date.getUTCDate();
  const monthName = months[date.getUTCMonth()];
  return `${day} de ${monthName}`;
}

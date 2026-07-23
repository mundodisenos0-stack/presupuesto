export type CategoryId =
  | 'alimentacion'
  | 'transporte'
  | 'servicios'
  | 'entretenimiento'
  | 'ropa'
  | 'vivienda'
  | 'salud'
  | 'educacion'
  | 'ingresos'
  | 'otros';

export type PaymentMethod = 'Nequi' | 'Daviplata' | 'Tarjeta' | 'Efectivo' | 'Transferencia';

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number; // positive for income, negative for expense
  type: 'expense' | 'income';
  category: CategoryId;
  date: string; // ISO format or YYYY-MM-DD
  formattedDateDisplay?: string; // e.g. "20 de Julio"
  note?: string;
  paymentMethod?: PaymentMethod;
}

export interface MonthlyBudget {
  totalBudget: number;
  monthName: string; // e.g. "Julio 2026"
  year: number;
  monthIndex: number; // 0-11
}

export interface QuickPreset {
  title: string;
  amount: number;
  category: CategoryId;
  icon: string;
}

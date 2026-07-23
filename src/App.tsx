import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FinancialSummaryCard } from './components/FinancialSummaryCard';
import { ExpenseChart } from './components/ExpenseChart';
import { RecentMovements } from './components/RecentMovements';
import { MovementsModal } from './components/MovementsModal';
import { DetailView } from './components/DetailView';
import { QuickExpenseScreen } from './components/QuickExpenseScreen';
import { RegisterIncomeScreen } from './components/RegisterIncomeScreen';
import { TransactionModal } from './components/TransactionModal';
import { BudgetModal } from './components/BudgetModal';
import { FinancialTipsModal } from './components/FinancialTipsModal';
import { AssistantDrawer } from './components/AssistantDrawer';
import { MonthlyBudget, Transaction } from './types';
import { INITIAL_BUDGET, INITIAL_TRANSACTIONS } from './data/initialData';
import { Plus, ListFilter, Receipt, Bot, Sparkles, Inbox } from 'lucide-react';

export default function App() {
  // Persistence keys
  const STORAGE_KEY_BUDGET = 'mi_presupuesto_budget_v1';
  const STORAGE_KEY_TRANSACTIONS = 'mi_presupuesto_transactions_v1';

  // Navigation View State
  type ViewMode = 'dashboard' | 'movimientos' | 'detalle' | 'registrar' | 'registrar_ingreso';
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  // Budget State
  const [budget, setBudget] = useState<MonthlyBudget>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BUDGET);
      return saved ? JSON.parse(saved) : INITIAL_BUDGET;
    } catch {
      return INITIAL_BUDGET;
    }
  });

  // Transactions State (Starts empty by default on fresh load to showcase initial empty states)
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
      if (saved) {
        return JSON.parse(saved);
      }
      // On initial fresh visit, start empty to show empty state cases
      return [];
    } catch {
      return [];
    }
  });

  // Assistant Drawer State
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Modals state
  const [isMovementsModalOpen, setIsMovementsModalOpen] = useState(false);
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [txDefaultType, setTxDefaultType] = useState<'expense' | 'income'>('expense');
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isTipsModalOpen, setIsTipsModalOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BUDGET, JSON.stringify(budget));
    } catch (e) {
      console.error('Error saving budget to localStorage', e);
    }
  }, [budget]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
    } catch (e) {
      console.error('Error saving transactions to localStorage', e);
    }
  }, [transactions]);

  // Check if any expense exists
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');
  const hasExpenses = expenseTransactions.length > 0;

  // Calculations
  const totalSpent = expenseTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  // Available balance formula: Budget + Total Income - Total Spent
  const availableBalance = budget.totalBudget + totalIncome - totalSpent;
  const progressPercentage = budget.totalBudget > 0 ? (totalSpent / budget.totalBudget) * 100 : 0;

  // Handlers
  const handleAddTransaction = (newTxData: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...newTxData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdateBudget = (newTotal: number) => {
    setBudget((prev) => ({
      ...prev,
      totalBudget: newTotal,
    }));
  };

  const handleToggleSampleOrClearData = () => {
    if (hasExpenses) {
      if (window.confirm('¿Vaciar todos los gastos para ver el estado inicial vacío?')) {
        setTransactions([]);
        setSelectedTransaction(null);
      }
    } else {
      setBudget(INITIAL_BUDGET);
      setTransactions(INITIAL_TRANSACTIONS);
      if (INITIAL_TRANSACTIONS.length > 0) {
        setSelectedTransaction(INITIAL_TRANSACTIONS[0]);
      }
    }
  };

  const handleSelectTransactionForDetail = (tx: Transaction) => {
    setSelectedTransaction(tx);
    setCurrentView('detalle');
  };

  return (
    <div className="min-h-screen bg-[#0b0e17] text-slate-100 p-3 sm:p-6 lg:p-8 font-sans selection:bg-blue-600 selection:text-white transition-colors">
      <div className="max-w-7xl mx-auto relative pb-16">
        {/* HEADER */}
        <Header
          monthName={budget.monthName}
          currentView={currentView}
          hasExpenses={hasExpenses}
          onSelectView={(view) => {
            if (view === 'detalle' && !selectedTransaction && expenseTransactions.length > 0) {
              setSelectedTransaction(expenseTransactions[0]);
            }
            setCurrentView(view);
          }}
          onResetData={handleToggleSampleOrClearData}
          onOpenTips={() => setIsTipsModalOpen(true)}
          onOpenAssistant={() => setIsAssistantOpen(true)}
        />

        {/* SCREEN 1: DASHBOARD */}
        {currentView === 'dashboard' && (
          <div className="space-y-6 animate-fadeIn">
            {/* TOP SUMMARY CARD (ALWAYS VISIBLE IN MAIN DASHBOARD) */}
            <FinancialSummaryCard
              totalBudget={budget.totalBudget}
              totalSpent={totalSpent}
              totalIncome={totalIncome}
              availableBalance={availableBalance}
              progressPercentage={progressPercentage}
              onOpenAddExpense={() => setCurrentView('registrar')}
              onOpenAddIncome={() => setCurrentView('registrar_ingreso')}
              onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
              onUpdateBudget={handleUpdateBudget}
            />

            {/* IF NO EXPENSES: SHOW EMPTY DASHBOARD VERSION INSIDE MAIN DASHBOARD */}
            {!hasExpenses ? (
              <div className="bg-[#0f1422] rounded-[28px] p-8 sm:p-12 border border-[#1d273c] shadow-2xl text-center flex flex-col items-center justify-center min-h-[320px] transition-all">
                <div className="w-16 h-16 rounded-3xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-4 shadow-inner">
                  <Receipt className="w-8 h-8" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Aún no hay gastos este mes
                </h3>
                <p className="text-sm text-slate-400 mt-2 max-w-md font-medium">
                  Registra el primero y empieza a ver en qué se va la plata
                </p>
                <button
                  onClick={() => setCurrentView('registrar')}
                  className="mt-6 bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-6 py-3.5 rounded-2xl text-sm flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                  <span>Registrar tu primer gasto</span>
                </button>
              </div>
            ) : (
              /* NORMAL POPULATED VERSION: CHART + RECENT MOVEMENTS */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 xl:col-span-8">
                  <ExpenseChart transactions={transactions} />
                </div>
                <div className="lg:col-span-5 xl:col-span-4">
                  <RecentMovements
                    transactions={transactions}
                    onDeleteTransaction={handleDeleteTransaction}
                    onOpenAddExpense={() => setCurrentView('registrar')}
                    onSelectTransaction={handleSelectTransactionForDetail}
                    onViewAllClick={() => setIsMovementsModalOpen(true)}
                    limitDisplay={5}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* SCREEN 2: MOVIMIENTOS */}
        {currentView === 'movimientos' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            {!hasExpenses ? (
              /* EMPTY MOVIMIENTOS VERSION */
              <div className="bg-[#0f1422] rounded-[28px] p-8 sm:p-12 border border-[#1d273c] shadow-2xl text-center flex flex-col items-center justify-center min-h-[380px]">
                <div className="w-16 h-16 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                  <ListFilter className="w-8 h-8" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Tus gastos van a vivir aquí
                </h3>
                <p className="text-sm text-slate-400 mt-2 max-w-md font-medium">
                  cada vez que pagues algo, lo registras y aparece en esta lista
                </p>
                <button
                  onClick={() => setCurrentView('registrar')}
                  className="mt-6 bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-6 py-3.5 rounded-2xl text-sm flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                  <span>Registrar gasto</span>
                </button>
              </div>
            ) : (
              /* NORMAL POPULATED MOVIMIENTOS VERSION */
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0f1422] border border-[#1d273c] p-6 rounded-[28px] shadow-xl text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-2xl flex items-center justify-center font-bold">
                      <ListFilter className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-white">
                        Historial de Movimientos
                      </h2>
                      <p className="text-xs text-slate-400">
                        Lista cronológica completa del mes. Haz clic en un movimiento para ver el detalle.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setCurrentView('registrar')}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-600/30 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Registrar Gasto (&lt;30s)</span>
                  </button>
                </div>

                <RecentMovements
                  transactions={transactions}
                  onDeleteTransaction={handleDeleteTransaction}
                  onOpenAddExpense={() => setCurrentView('registrar')}
                  onSelectTransaction={handleSelectTransactionForDetail}
                  limitDisplay={0}
                />
              </>
            )}
          </div>
        )}

        {/* SCREEN 3: DETALLE */}
        {currentView === 'detalle' && (
          <div className="max-w-4xl mx-auto animate-fadeIn">
            {!hasExpenses || !selectedTransaction ? (
              /* EMPTY DETALLE VERSION (SOFT TEXT ONLY, NO BUTTON) */
              <div className="bg-[#0f1422] rounded-[28px] p-8 sm:p-12 border border-[#1d273c] shadow-2xl text-center flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-12 h-12 rounded-2xl bg-slate-800/50 border border-slate-700/50 text-slate-400 flex items-center justify-center mb-3">
                  <Inbox className="w-6 h-6" />
                </div>
                <p className="text-sm sm:text-base text-slate-400 font-medium">
                  Selecciona un gasto en Movimientos para ver el detalle
                </p>
              </div>
            ) : (
              /* NORMAL POPULATED DETALLE VERSION */
              <DetailView
                transaction={selectedTransaction}
                onBack={() => setCurrentView('movimientos')}
              />
            )}
          </div>
        )}

        {/* SCREEN 4: REGISTRAR GASTO (< 30 SEGUNDOS) */}
        {currentView === 'registrar' && (
          <QuickExpenseScreen
            onAddTransaction={(tx) => {
              handleAddTransaction(tx);
              // Automatic transition to dashboard view with populated data
              setCurrentView('dashboard');
            }}
            onSuccess={() => setCurrentView('dashboard')}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}

        {/* SCREEN 5: REGISTRAR NUEVO INGRESO */}
        {currentView === 'registrar_ingreso' && (
          <RegisterIncomeScreen
            onAddTransaction={(tx) => {
              handleAddTransaction(tx);
              setCurrentView('dashboard');
            }}
            onSuccess={() => setCurrentView('dashboard')}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}

        {/* FOOTER */}
        <footer className="mt-12 text-center pb-8 border-t border-[#1d273c] pt-6">
          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-[3px]">
            Mi Presupuesto Mensual • Colombia
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Gestión de presupuesto mensual e inteligencia financiera con IA en pesos colombianos (COP).
          </p>
        </footer>

        {/* FLOATING AI ASSISTANT LAUNCHER BUTTON */}
        <button
          onClick={() => setIsAssistantOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-[#5B3DF5] to-indigo-600 hover:scale-105 active:scale-95 text-white p-3.5 sm:px-5 sm:py-3.5 rounded-full sm:rounded-2xl shadow-2xl shadow-[#5B3DF5]/50 flex items-center gap-2.5 font-black text-xs sm:text-sm border border-indigo-400/30 transition-all cursor-pointer group"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0b0e17] animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0b0e17]" />
          </div>
          <span className="hidden sm:inline">Asistente IA</span>
          <Sparkles className="w-4 h-4 text-amber-300 animate-spin [animation-duration:8s]" />
        </button>

        {/* ASSISTANT DRAWER */}
        <AssistantDrawer
          isOpen={isAssistantOpen}
          onClose={() => setIsAssistantOpen(false)}
          userName="Carlos"
          availableBalance={availableBalance}
          onRegisterExpense={(expense) => {
            handleAddTransaction(expense);
            // Automatic transition when expense is registered via IA
            setCurrentView('dashboard');
          }}
        />

        {/* MODALS */}
        <MovementsModal
          isOpen={isMovementsModalOpen}
          onClose={() => setIsMovementsModalOpen(false)}
          transactions={transactions}
          onDeleteTransaction={handleDeleteTransaction}
          onOpenAddExpense={() => setCurrentView('registrar')}
          onSelectTransaction={handleSelectTransactionForDetail}
        />

        <TransactionModal
          isOpen={isAddTxModalOpen}
          defaultType={txDefaultType}
          onClose={() => setIsAddTxModalOpen(false)}
          onAddTransaction={handleAddTransaction}
        />

        <BudgetModal
          isOpen={isBudgetModalOpen}
          currentBudget={budget.totalBudget}
          onClose={() => setIsBudgetModalOpen(false)}
          onUpdateBudget={handleUpdateBudget}
        />

        <FinancialTipsModal
          isOpen={isTipsModalOpen}
          onClose={() => setIsTipsModalOpen(false)}
        />
      </div>
    </div>
  );
}

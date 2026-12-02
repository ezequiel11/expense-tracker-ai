'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Expense, ExpenseInput } from '@/types/expense';
import { loadExpenses, saveExpenses } from '@/lib/storage';
import { createSampleExpenses } from '@/lib/sample-data';

type FormTarget = Expense | 'new' | null;

interface ExpensesContextValue {
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  dismissError: () => void;
  addExpense: (input: ExpenseInput) => void;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  loadSampleData: () => void;
  clearAll: () => void;
  formTarget: FormTarget;
  openForm: (expense?: Expense) => void;
  closeForm: () => void;
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formTarget, setFormTarget] = useState<FormTarget>(null);

  // Load from localStorage after mount (avoids SSR hydration mismatches).
  useEffect(() => {
    try {
      setExpenses(loadExpenses());
    } catch {
      setError('Your saved expenses could not be read. Starting with an empty list.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persist on every change once the initial load has finished.
  useEffect(() => {
    if (isLoading) return;
    try {
      saveExpenses(expenses);
    } catch {
      setError('Changes could not be saved (browser storage may be full or disabled).');
    }
  }, [expenses, isLoading]);

  const addExpense = useCallback((input: ExpenseInput) => {
    const now = new Date().toISOString();
    setExpenses((prev) => [{ ...input, id: makeId(), createdAt: now, updatedAt: now }, ...prev]);
  }, []);

  const updateExpense = useCallback((id: string, input: ExpenseInput) => {
    const now = new Date().toISOString();
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...input, updatedAt: now } : e)));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const loadSampleData = useCallback(() => {
    setExpenses((prev) => [...createSampleExpenses(), ...prev]);
  }, []);

  const clearAll = useCallback(() => setExpenses([]), []);
  const dismissError = useCallback(() => setError(null), []);
  const openForm = useCallback((expense?: Expense) => setFormTarget(expense ?? 'new'), []);
  const closeForm = useCallback(() => setFormTarget(null), []);

  const value = useMemo<ExpensesContextValue>(
    () => ({
      expenses,
      isLoading,
      error,
      dismissError,
      addExpense,
      updateExpense,
      deleteExpense,
      loadSampleData,
      clearAll,
      formTarget,
      openForm,
      closeForm,
    }),
    [
      expenses,
      isLoading,
      error,
      dismissError,
      addExpense,
      updateExpense,
      deleteExpense,
      loadSampleData,
      clearAll,
      formTarget,
      openForm,
      closeForm,
    ],
  );

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses(): ExpensesContextValue {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpensesProvider');
  return ctx;
}

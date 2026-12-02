'use client';

import type { ReactNode } from 'react';
import { useExpenses } from '@/context/ExpensesContext';
import Navbar from './Navbar';
import ExpenseFormModal from './ExpenseFormModal';

export default function AppShell({ children }: { children: ReactNode }) {
  const { error, dismissError } = useExpenses();

  return (
    <div className="min-h-screen">
      <Navbar />
      {error && (
        <div role="alert" className="border-b border-red-200 bg-red-50">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 text-sm text-red-800 sm:px-6 lg:px-8">
            <p>{error}</p>
            <button
              type="button"
              onClick={dismissError}
              className="shrink-0 font-semibold underline hover:no-underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <ExpenseFormModal />
    </div>
  );
}

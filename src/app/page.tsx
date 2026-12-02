'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useExpenses } from '@/context/ExpensesContext';
import { useToast } from '@/context/ToastContext';
import { applyFilters, DEFAULT_FILTERS } from '@/lib/filters';
import SummaryCards from '@/components/SummaryCards';
import CategoryChart from '@/components/CategoryChart';
import MonthlyChart from '@/components/MonthlyChart';
import ExpenseList from '@/components/ExpenseList';
import EmptyState from '@/components/EmptyState';
import { DashboardSkeleton } from '@/components/LoadingSkeleton';
import { PlusIcon } from '@/components/icons';

export default function DashboardPage() {
  const { expenses, isLoading, openForm, loadSampleData } = useExpenses();
  const { toast } = useToast();

  const recent = useMemo(() => applyFilters(expenses, DEFAULT_FILTERS).slice(0, 5), [expenses]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">A snapshot of where your money is going.</p>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : expenses.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No expenses yet"
            description="Add your first expense to see spending summaries and charts, or load sample data to explore the app."
          >
            <button type="button" className="btn-primary" onClick={() => openForm()}>
              <PlusIcon className="h-4 w-4" />
              Add your first expense
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                loadSampleData();
                toast('Sample data loaded', 'info');
              }}
            >
              Load sample data
            </button>
          </EmptyState>
        </div>
      ) : (
        <div className="space-y-6">
          <SummaryCards expenses={expenses} />

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card p-5" aria-labelledby="category-heading">
              <h2 id="category-heading" className="text-base font-semibold text-slate-900">
                Spending by category
              </h2>
              <p className="mb-5 text-xs text-slate-500">All time</p>
              <CategoryChart expenses={expenses} />
            </section>

            <section className="card p-5" aria-labelledby="monthly-heading">
              <h2 id="monthly-heading" className="text-base font-semibold text-slate-900">
                Monthly spending
              </h2>
              <p className="mb-5 text-xs text-slate-500">Last 6 months</p>
              <MonthlyChart expenses={expenses} />
            </section>
          </div>

          <section className="card overflow-hidden" aria-labelledby="recent-heading">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 id="recent-heading" className="text-base font-semibold text-slate-900">
                Recent expenses
              </h2>
              <Link href="/expenses" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                View all →
              </Link>
            </div>
            <ExpenseList expenses={recent} readOnly />
          </section>
        </div>
      )}
    </div>
  );
}

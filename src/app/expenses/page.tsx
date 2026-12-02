'use client';

import { useMemo, useState } from 'react';
import { useExpenses } from '@/context/ExpensesContext';
import { useToast } from '@/context/ToastContext';
import { applyFilters, DEFAULT_FILTERS, type Filters } from '@/lib/filters';
import { sumAmounts } from '@/lib/analytics';
import { downloadCsv } from '@/lib/export';
import { formatCurrency } from '@/lib/format';
import ExpenseFilters from '@/components/ExpenseFilters';
import ExpenseList from '@/components/ExpenseList';
import EmptyState from '@/components/EmptyState';
import ConfirmDialog from '@/components/ConfirmDialog';
import { ListSkeleton } from '@/components/LoadingSkeleton';
import { DownloadIcon, PlusIcon } from '@/components/icons';

export default function ExpensesPage() {
  const { expenses, isLoading, openForm, loadSampleData, clearAll } = useExpenses();
  const { toast } = useToast();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => applyFilters(expenses, filters), [expenses, filters]);
  const filteredTotal = useMemo(() => sumAmounts(filtered), [filtered]);

  function handleExport() {
    if (filtered.length === 0) {
      toast('There are no expenses to export', 'info');
      return;
    }
    try {
      downloadCsv(filtered);
      toast(`Exported ${filtered.length} expense${filtered.length === 1 ? '' : 's'} to CSV`);
    } catch {
      toast('Export failed. Please try again.', 'error');
    }
  }

  function handleClearAll() {
    clearAll();
    setConfirmClear(false);
    setFilters(DEFAULT_FILTERS);
    toast('All expenses deleted', 'info');
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Expenses</h1>
          <p className="mt-1 text-sm text-slate-500">Search, filter, edit and export your expenses.</p>
        </div>
        {!isLoading && expenses.length > 0 && (
          <button type="button" className="btn-secondary" onClick={handleExport}>
            <DownloadIcon className="h-4 w-4" />
            Export CSV
          </button>
        )}
      </div>

      {isLoading ? (
        <ListSkeleton />
      ) : expenses.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No expenses yet"
            description="Start tracking your spending by adding an expense, or load sample data to try the filters and export."
          >
            <button type="button" className="btn-primary" onClick={() => openForm()}>
              <PlusIcon className="h-4 w-4" />
              Add expense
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
        <div className="space-y-4">
          <ExpenseFilters filters={filters} onChange={setFilters} />

          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 text-sm text-slate-500">
              <p>
                Showing <span className="font-semibold text-slate-900">{filtered.length}</span> of {expenses.length}{' '}
                expenses
              </p>
              <p>
                Total{' '}
                <span className="font-semibold tabular-nums text-slate-900">{formatCurrency(filteredTotal)}</span>
              </p>
            </div>

            {filtered.length > 0 ? (
              <ExpenseList expenses={filtered} />
            ) : (
              <EmptyState
                icon="🔍"
                title="No matching expenses"
                description="Try adjusting your search, category or date range."
              >
                <button type="button" className="btn-secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                  Clear filters
                </button>
              </EmptyState>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-sm font-medium text-slate-500 hover:text-red-600"
            >
              Delete all data
            </button>
          </div>
        </div>
      )}

      {confirmClear && (
        <ConfirmDialog
          title="Delete all expenses?"
          message={`This permanently removes all ${expenses.length} expenses stored in this browser. This cannot be undone.`}
          confirmLabel="Delete all"
          onConfirm={handleClearAll}
          onCancel={() => setConfirmClear(false)}
        />
      )}
    </div>
  );
}

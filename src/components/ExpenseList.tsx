'use client';

import { useState } from 'react';
import type { Expense } from '@/types/expense';
import { useExpenses } from '@/context/ExpensesContext';
import { useToast } from '@/context/ToastContext';
import { CATEGORY_META } from '@/lib/constants';
import { formatCurrency, formatDate } from '@/lib/format';
import CategoryBadge from './CategoryBadge';
import ConfirmDialog from './ConfirmDialog';
import { PencilIcon, TrashIcon } from './icons';

interface ExpenseListProps {
  expenses: Expense[];
  /** Hides edit/delete actions (used for the dashboard preview). */
  readOnly?: boolean;
}

export default function ExpenseList({ expenses, readOnly = false }: ExpenseListProps) {
  const { openForm, deleteExpense } = useExpenses();
  const { toast } = useToast();
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

  function confirmDelete() {
    if (!pendingDelete) return;
    deleteExpense(pendingDelete.id);
    toast('Expense deleted', 'info');
    setPendingDelete(null);
  }

  return (
    <>
      <ul className="divide-y divide-slate-100">
        {expenses.map((expense) => {
          const meta = CATEGORY_META[expense.category];
          return (
            <li
              key={expense.id}
              className="flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50 sm:gap-4 sm:px-5"
            >
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ring-1 ring-inset ${meta.badge}`}
              >
                {meta.emoji}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{expense.description}</p>
                <p className="text-xs text-slate-500">
                  {formatDate(expense.date)}
                  <span className="sm:hidden"> · {expense.category}</span>
                </p>
              </div>

              <div className="hidden sm:block">
                <CategoryBadge category={expense.category} />
              </div>

              <p className="w-24 text-right text-sm font-semibold tabular-nums text-slate-900">
                {formatCurrency(expense.amount)}
              </p>

              {!readOnly && (
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => openForm(expense)}
                    aria-label={`Edit ${expense.description}`}
                    className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(expense)}
                    aria-label={`Delete ${expense.description}`}
                    className="rounded-md p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {pendingDelete && (
        <ConfirmDialog
          title="Delete expense?"
          message={`"${pendingDelete.description}" (${formatCurrency(pendingDelete.amount)}) will be permanently removed.`}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </>
  );
}

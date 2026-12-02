'use client';

import { useMemo } from 'react';
import type { Expense } from '@/types/expense';
import { getMonthlyTotals } from '@/lib/analytics';
import { formatCompactCurrency, formatCurrency } from '@/lib/format';

export default function MonthlyChart({ expenses }: { expenses: Expense[] }) {
  const data = useMemo(() => getMonthlyTotals(expenses, 6), [expenses]);
  const max = Math.max(...data.map((d) => d.total), 1);
  const hasData = data.some((d) => d.total > 0);

  if (!hasData) {
    return <p className="py-10 text-center text-sm text-slate-500">No spending in the last 6 months.</p>;
  }

  return (
    <div role="img" aria-label="Bar chart of spending over the last 6 months" className="grid grid-cols-6 gap-2 sm:gap-4">
      {data.map((month, index) => {
        const isCurrent = index === data.length - 1;
        return (
          <div key={month.key} className="flex flex-col items-center">
            <div className="flex h-44 w-full flex-col items-center justify-end">
              <span className="mb-1 text-[11px] font-medium tabular-nums text-slate-600">
                {month.total > 0 ? formatCompactCurrency(month.total) : ''}
              </span>
              <div
                title={`${month.label}: ${formatCurrency(month.total)}`}
                className={`w-full max-w-[44px] rounded-t-md transition-all ${
                  isCurrent ? 'bg-indigo-600' : 'bg-indigo-300'
                }`}
                style={{
                  height: `${(month.total / max) * 85}%`,
                  minHeight: month.total > 0 ? 4 : 0,
                }}
              />
            </div>
            <span className={`mt-2 text-xs ${isCurrent ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
              {month.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

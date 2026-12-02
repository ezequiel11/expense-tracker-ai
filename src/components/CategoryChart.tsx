'use client';

import { useMemo } from 'react';
import type { Expense } from '@/types/expense';
import { getCategoryTotals, sumAmounts, type CategoryTotal } from '@/lib/analytics';
import { CATEGORY_META } from '@/lib/constants';
import { formatCompactCurrency, formatCurrency, formatPercent } from '@/lib/format';

// Circle radius chosen so the circumference is exactly 100 (stroke-dasharray maps 1:1 to percent).
const RADIUS = 15.9155;

export default function CategoryChart({ expenses }: { expenses: Expense[] }) {
  const totals = useMemo(() => getCategoryTotals(expenses), [expenses]);
  const grandTotal = useMemo(() => sumAmounts(expenses), [expenses]);

  const segments = useMemo(
    () =>
      totals.reduce<{ item: CategoryTotal; offset: number }[]>((acc, item) => {
        const last = acc[acc.length - 1];
        acc.push({ item, offset: last ? last.offset + last.item.percent : 0 });
        return acc;
      }, []),
    [totals],
  );

  if (totals.length === 0) {
    return <p className="py-10 text-center text-sm text-slate-500">No spending to chart yet.</p>;
  }

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <svg
          viewBox="0 0 36 36"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label="Donut chart of spending by category"
        >
          <circle cx="18" cy="18" r={RADIUS} fill="none" stroke="#f1f5f9" strokeWidth="4" />
          {segments.map(({ item, offset }) => (
            <circle
              key={item.category}
              cx="18"
              cy="18"
              r={RADIUS}
              fill="none"
              stroke={CATEGORY_META[item.category].color}
              strokeWidth="4"
              strokeDasharray={`${item.percent} ${100 - item.percent}`}
              strokeDashoffset={-offset}
            >
              <title>{`${item.category}: ${formatCurrency(item.total)}`}</title>
            </circle>
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-slate-500">Total</span>
          <span className="text-lg font-bold tabular-nums text-slate-900">{formatCompactCurrency(grandTotal)}</span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-3">
        {totals.map((item) => (
          <li key={item.category}>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CATEGORY_META[item.category].color }}
                />
                {item.category}
              </span>
              <span className="tabular-nums text-slate-600">
                {formatCurrency(item.total)}{' '}
                <span className="text-xs text-slate-400">({formatPercent(item.percent)})</span>
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${item.percent}%`,
                  backgroundColor: CATEGORY_META[item.category].color,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

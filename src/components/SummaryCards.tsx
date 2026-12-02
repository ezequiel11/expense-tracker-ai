'use client';

import { useMemo, type ReactNode } from 'react';
import type { Expense } from '@/types/expense';
import { getSummary } from '@/lib/analytics';
import { CATEGORY_META } from '@/lib/constants';
import { formatCurrency, formatPercent } from '@/lib/format';

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint: ReactNode;
  icon: string;
  accent: string;
}

function StatCard({ label, value, hint, icon, accent }: StatCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg ${accent}`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 truncate text-2xl font-bold tabular-nums tracking-tight text-slate-900">{value}</p>
      <div className="mt-1 text-xs text-slate-500">{hint}</div>
    </div>
  );
}

export default function SummaryCards({ expenses }: { expenses: Expense[] }) {
  const summary = useMemo(() => getSummary(expenses), [expenses]);
  const monthLabel = useMemo(
    () => new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [],
  );

  const { monthChange, topCategory } = summary;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Total spending"
        icon="💰"
        accent="bg-indigo-50"
        value={formatCurrency(summary.total)}
        hint={`${summary.count} expense${summary.count === 1 ? '' : 's'} recorded`}
      />

      <StatCard
        label="This month"
        icon="📅"
        accent="bg-emerald-50"
        value={formatCurrency(summary.thisMonth)}
        hint={
          monthChange === null ? (
            `${monthLabel} · no spending last month`
          ) : (
            <span>
              <span className={monthChange > 0 ? 'font-medium text-red-600' : 'font-medium text-emerald-600'}>
                {monthChange > 0 ? '▲' : monthChange < 0 ? '▼' : '•'} {formatPercent(Math.abs(monthChange))}
              </span>{' '}
              vs last month ({formatCurrency(summary.lastMonth)})
            </span>
          )
        }
      />

      <StatCard
        label="Top category"
        icon={topCategory ? CATEGORY_META[topCategory.category].emoji : '🏷️'}
        accent="bg-amber-50"
        value={topCategory ? topCategory.category : '—'}
        hint={
          topCategory
            ? `${formatCurrency(topCategory.total)} · ${formatPercent(topCategory.percent)} of spending`
            : 'No data yet'
        }
      />

      <StatCard
        label="Average expense"
        icon="📊"
        accent="bg-sky-50"
        value={formatCurrency(summary.average)}
        hint="Per transaction, all time"
      />
    </div>
  );
}

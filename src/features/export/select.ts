import { CATEGORIES, type Category, type Expense } from '@/types/expense';
import { getCategoryTotals, sumAmounts } from '@/lib/analytics';
import type { ExportFilters, ExportSummary } from './types';

export function inDateRange(expense: Expense, from: string, to: string): boolean {
  return (!from || expense.date >= from) && (!to || expense.date <= to);
}

/** Newest first; creation time breaks ties so same-day entries keep a stable order. */
function newestFirst(a: Expense, b: Expense): number {
  return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
}

/** Applies the date range and category filters. Never mutates the input. */
export function selectRecords(expenses: Expense[], filters: ExportFilters): Expense[] {
  const allowed = new Set<Category>(filters.categories);
  return expenses
    .filter((e) => allowed.has(e.category) && inDateRange(e, filters.from, filters.to))
    .sort(newestFirst);
}

/** Records per category inside the date range, ignoring the category selection. */
export function countByCategory(
  expenses: Expense[],
  from: string,
  to: string,
): Record<Category, number> {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const expense of expenses) {
    if (inDateRange(expense, from, to)) counts[expense.category] += 1;
  }
  return counts;
}

export function buildSummary(records: Expense[]): ExportSummary {
  const total = sumAmounts(records);

  let firstDate: string | null = null;
  let lastDate: string | null = null;
  for (const { date } of records) {
    if (firstDate === null || date < firstDate) firstDate = date;
    if (lastDate === null || date > lastDate) lastDate = date;
  }

  return {
    count: records.length,
    total,
    average: records.length ? Math.round((total / records.length) * 100) / 100 : 0,
    firstDate,
    lastDate,
    byCategory: getCategoryTotals(records),
  };
}

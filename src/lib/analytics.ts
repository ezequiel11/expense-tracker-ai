import { CATEGORIES, type Category, type Expense } from '@/types/expense';

export interface CategoryTotal {
  category: Category;
  total: number;
  count: number;
  percent: number;
}

export interface MonthlyTotal {
  key: string;
  label: string;
  total: number;
}

export interface Summary {
  total: number;
  count: number;
  average: number;
  thisMonth: number;
  lastMonth: number;
  /** Percentage change vs. last month; null when last month has no spending. */
  monthChange: number | null;
  topCategory: CategoryTotal | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export const sumAmounts = (items: Expense[]) => round2(items.reduce((s, e) => s + e.amount, 0));

export function monthKeyOf(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number);
  return monthKeyOf(new Date(y, m - 1 + delta, 1));
}

export function getMonthTotal(expenses: Expense[], key: string): number {
  return sumAmounts(expenses.filter((e) => e.date.startsWith(key)));
}

export function getCategoryTotals(expenses: Expense[]): CategoryTotal[] {
  const grand = expenses.reduce((s, e) => s + e.amount, 0);
  return CATEGORIES.map((category) => {
    const items = expenses.filter((e) => e.category === category);
    const total = sumAmounts(items);
    return {
      category,
      total,
      count: items.length,
      percent: grand > 0 ? (total / grand) * 100 : 0,
    };
  })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function getMonthlyTotals(expenses: Expense[], months = 6, now = new Date()): MonthlyTotal[] {
  const current = monthKeyOf(now);
  return Array.from({ length: months }, (_, i) => {
    const key = shiftMonth(current, i - (months - 1));
    const [y, m] = key.split('-').map(Number);
    return {
      key,
      label: new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' }),
      total: getMonthTotal(expenses, key),
    };
  });
}

export function getSummary(expenses: Expense[], now = new Date()): Summary {
  const currentKey = monthKeyOf(now);
  const total = sumAmounts(expenses);
  const thisMonth = getMonthTotal(expenses, currentKey);
  const lastMonth = getMonthTotal(expenses, shiftMonth(currentKey, -1));
  return {
    total,
    count: expenses.length,
    average: expenses.length ? round2(total / expenses.length) : 0,
    thisMonth,
    lastMonth,
    monthChange: lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : null,
    topCategory: getCategoryTotals(expenses)[0] ?? null,
  };
}

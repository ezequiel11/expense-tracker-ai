import { CATEGORIES, type Category, type Expense } from '@/types/expense';
import { STORAGE_KEY } from './constants';
import { isValidISODate } from './validation';

function sanitize(raw: unknown): Expense | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || typeof r.date !== 'string' || !isValidISODate(r.date)) return null;
  if (typeof r.amount !== 'number' || !Number.isFinite(r.amount) || r.amount <= 0) return null;

  const now = new Date().toISOString();
  return {
    id: r.id,
    date: r.date,
    amount: r.amount,
    category: CATEGORIES.includes(r.category as Category) ? (r.category as Category) : 'Other',
    description: typeof r.description === 'string' ? r.description : '',
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : now,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : now,
  };
}

export function loadExpenses(): Expense[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed)) return [];
  return parsed.map(sanitize).filter((e): e is Expense => e !== null);
}

export function saveExpenses(expenses: Expense[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

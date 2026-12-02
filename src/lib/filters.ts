import type { Category, Expense } from '@/types/expense';

export type SortKey = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export interface Filters {
  search: string;
  category: Category | 'All';
  /** Inclusive start date (YYYY-MM-DD) or empty. */
  from: string;
  /** Inclusive end date (YYYY-MM-DD) or empty. */
  to: string;
  sort: SortKey;
}

export const DEFAULT_FILTERS: Filters = {
  search: '',
  category: 'All',
  from: '',
  to: '',
  sort: 'date-desc',
};

export function hasActiveFilters(f: Filters): boolean {
  return Boolean(f.search.trim() || f.category !== 'All' || f.from || f.to);
}

export function applyFilters(expenses: Expense[], f: Filters): Expense[] {
  const query = f.search.trim().toLowerCase();

  const filtered = expenses.filter((e) => {
    if (f.category !== 'All' && e.category !== f.category) return false;
    if (f.from && e.date < f.from) return false;
    if (f.to && e.date > f.to) return false;
    if (query) {
      const haystack = `${e.description} ${e.category} ${e.amount.toFixed(2)}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    switch (f.sort) {
      case 'date-asc':
        return a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
      case 'amount-desc':
        return b.amount - a.amount;
      case 'amount-asc':
        return a.amount - b.amount;
      case 'date-desc':
      default:
        return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    }
  });
}

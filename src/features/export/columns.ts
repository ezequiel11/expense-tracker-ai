import type { Expense } from '@/types/expense';
import { formatCurrency, formatDate } from '@/lib/format';

/**
 * Single source of truth for the exported columns. CSV, the PDF table and the
 * on-screen preview all derive from this list so they can never drift apart.
 */
export interface ExportColumn {
  key: 'date' | 'category' | 'description' | 'amount';
  header: string;
  align: 'left' | 'right';
  /** Machine-friendly value (ISO dates, plain numbers). Used by CSV. */
  raw(expense: Expense): string;
  /** Human-friendly value (long dates, currency). Used by the PDF report. */
  display(expense: Expense): string;
}

export const EXPORT_COLUMNS: readonly ExportColumn[] = [
  {
    key: 'date',
    header: 'Date',
    align: 'left',
    raw: (e) => e.date,
    display: (e) => formatDate(e.date),
  },
  {
    key: 'category',
    header: 'Category',
    align: 'left',
    raw: (e) => e.category,
    display: (e) => e.category,
  },
  {
    key: 'description',
    header: 'Description',
    align: 'left',
    raw: (e) => e.description,
    display: (e) => e.description,
  },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    raw: (e) => e.amount.toFixed(2),
    display: (e) => formatCurrency(e.amount),
  },
];

import type { Expense } from '@/types/expense';
import { todayISO } from './format';

/** UTF-8 byte order mark so Excel detects the encoding correctly. */
const UTF8_BOM = String.fromCharCode(0xfeff);

/**
 * Escapes a CSV cell (quoting only when needed) and neutralizes
 * spreadsheet formula injection.
 */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function expensesToCsv(expenses: Expense[]): string {
  const header = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    csvCell(e.date),
    csvCell(e.category),
    e.amount.toFixed(2),
    csvCell(e.description),
  ]);
  return [header, ...rows].map((r) => r.join(',')).join('\r\n');
}

export function downloadCsv(expenses: Expense[]): void {
  const blob = new Blob([UTF8_BOM, expensesToCsv(expenses)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expenses-${todayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

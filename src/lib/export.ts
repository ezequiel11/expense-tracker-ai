import type { Expense } from '@/types/expense';
import { todayISO } from './format';

/** UTF-8 byte order mark so Excel detects the encoding correctly. */
const UTF8_BOM = String.fromCharCode(0xfeff);

/** Escapes a CSV cell and neutralizes spreadsheet formula injection. */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function expensesToCsv(expenses: Expense[]): string {
  const header = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((e) => [
    csvCell(e.date),
    csvCell(e.category),
    csvCell(e.description),
    e.amount.toFixed(2),
  ]);
  return [header.map(csvCell), ...rows].map((r) => r.join(',')).join('\r\n');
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

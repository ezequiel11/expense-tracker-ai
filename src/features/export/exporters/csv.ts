import type { Expense } from '@/types/expense';
import { EXPORT_COLUMNS } from '../columns';
import type { Exporter } from '../types';

/** UTF-8 byte order mark so Excel detects the encoding correctly. */
const UTF8_BOM = String.fromCharCode(0xfeff);
const MIME_TYPE = 'text/csv;charset=utf-8';

/** Quotes a cell only when needed and neutralizes spreadsheet formula injection. */
export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(records: Expense[]): string {
  const lines = [
    EXPORT_COLUMNS.map((column) => csvCell(column.header)).join(','),
    ...records.map((record) => EXPORT_COLUMNS.map((column) => csvCell(column.raw(record))).join(',')),
  ];
  return `${lines.join('\r\n')}\r\n`;
}

export const csvExporter: Exporter = {
  format: 'csv',
  label: 'CSV',
  description: 'Opens in Excel, Numbers and Google Sheets',
  extension: 'csv',
  mimeType: MIME_TYPE,
  async export({ records }) {
    return new Blob([UTF8_BOM, toCsv(records)], { type: MIME_TYPE });
  },
};

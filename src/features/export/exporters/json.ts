import type { Expense } from '@/types/expense';
import type { ExportJob, Exporter } from '../types';

const MIME_TYPE = 'application/json;charset=utf-8';

/** Bump when the shape of the exported document changes. */
export const JSON_SCHEMA_VERSION = 1;

/** Structured export: a `meta` block describing the export plus the `expenses` array. */
export function toJson(
  records: Expense[],
  { summary, filters, generatedAt }: Pick<ExportJob, 'summary' | 'filters' | 'generatedAt'>,
): string {
  const document = {
    meta: {
      app: 'ExpenseTracker',
      schemaVersion: JSON_SCHEMA_VERSION,
      exportedAt: generatedAt.toISOString(),
      currency: 'USD',
      recordCount: summary.count,
      totalAmount: summary.total,
      filters: {
        from: filters.from || null,
        to: filters.to || null,
        categories: filters.categories,
      },
    },
    expenses: records.map(({ id, date, category, amount, description, createdAt, updatedAt }) => ({
      id,
      date,
      category,
      amount,
      description,
      createdAt,
      updatedAt,
    })),
  };
  return `${JSON.stringify(document, null, 2)}\n`;
}

export const jsonExporter: Exporter = {
  format: 'json',
  label: 'JSON',
  description: 'Structured data for backups and scripts',
  extension: 'json',
  mimeType: MIME_TYPE,
  async export(job) {
    return new Blob([toJson(job.records, job)], { type: MIME_TYPE });
  },
};

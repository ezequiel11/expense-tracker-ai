import type { Expense } from '@/types/expense';
import { EXPORTERS } from './exporters';
import { buildFilename, resolveFilename, validateOptions } from './options';
import { buildSummary, selectRecords } from './select';
import type { ExportFormat, ExportOptions, Exporter } from './types';

/** An error whose message is safe to show to the user as-is. */
export class ExportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ExportError';
  }
}

export interface ExportRequest {
  expenses: Expense[];
  options: ExportOptions;
  now?: Date;
  onProgress?: (message: string) => void;
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  count: number;
}

/**
 * Framework-agnostic export pipeline: validate -> select -> summarize -> serialize.
 * Pure apart from the exporter it calls, which keeps it easy to test.
 */
export async function runExport(
  { expenses, options, now = new Date(), onProgress }: ExportRequest,
  exporters: Record<ExportFormat, Exporter> = EXPORTERS,
): Promise<ExportResult> {
  const problems = Object.values(validateOptions(options));
  if (problems.length > 0) throw new ExportError(problems[0]);

  const records = selectRecords(expenses, options);
  if (records.length === 0) throw new ExportError('No records match the selected filters.');

  const exporter = exporters[options.format];
  onProgress?.('Preparing data…');

  const blob = await exporter.export({
    records,
    summary: buildSummary(records),
    filters: { from: options.from, to: options.to, categories: options.categories },
    generatedAt: now,
    onProgress,
  });

  return {
    blob,
    filename: buildFilename(resolveFilename(options, now), exporter.extension),
    count: records.length,
  };
}

import type { CategoryTotal } from '@/lib/analytics';
import type { Category, Expense } from '@/types/expense';

export type ExportFormat = 'csv' | 'json' | 'pdf';

/** Everything the user can configure in the export dialog. */
export interface ExportOptions {
  format: ExportFormat;
  /** Inclusive lower bound (YYYY-MM-DD). Empty string means "no lower bound". */
  from: string;
  /** Inclusive upper bound (YYYY-MM-DD). Empty string means "no upper bound". */
  to: string;
  categories: Category[];
  /** Custom file name without extension. `null` means "use the suggested name". */
  filename: string | null;
}

export type ExportFilters = Pick<ExportOptions, 'from' | 'to' | 'categories'>;

export interface ExportSummary {
  count: number;
  total: number;
  average: number;
  firstDate: string | null;
  lastDate: string | null;
  byCategory: CategoryTotal[];
}

/** Everything an exporter needs to produce a file. */
export interface ExportJob {
  /** Already filtered and sorted (newest first). */
  records: Expense[];
  summary: ExportSummary;
  filters: ExportFilters;
  generatedAt: Date;
  /** Lets slow exporters report what they are doing (shown in the dialog). */
  onProgress?: (message: string) => void;
}

/** Strategy interface: one implementation per output format. */
export interface Exporter {
  readonly format: ExportFormat;
  readonly label: string;
  readonly description: string;
  /** File extension without the leading dot. */
  readonly extension: string;
  readonly mimeType: string;
  export(job: ExportJob): Promise<Blob>;
}

export type ExportErrors = Partial<Record<'dateRange' | 'categories' | 'filename', string>>;

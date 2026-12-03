import type { ExportFormat, Exporter } from '../types';
import { csvExporter } from './csv';
import { jsonExporter } from './json';
import { pdfExporter } from './pdf';

/** Registry of available exporters. Adding a format means adding one entry here. */
export const EXPORTERS: Record<ExportFormat, Exporter> = {
  csv: csvExporter,
  json: jsonExporter,
  pdf: pdfExporter,
};

/** Display order in the format picker. */
export const EXPORT_FORMATS: readonly ExportFormat[] = ['csv', 'json', 'pdf'];

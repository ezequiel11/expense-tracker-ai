import type { ExportFormat } from './types';

const FORMAT_KEY = 'expense-tracker:export-format';

const isFormat = (value: unknown): value is ExportFormat =>
  value === 'csv' || value === 'json' || value === 'pdf';

/** Last format the user exported with. Falls back to CSV if storage is unavailable. */
export function loadPreferredFormat(): ExportFormat {
  try {
    const stored = window.localStorage.getItem(FORMAT_KEY);
    return isFormat(stored) ? stored : 'csv';
  } catch {
    return 'csv';
  }
}

export function savePreferredFormat(format: ExportFormat): void {
  try {
    window.localStorage.setItem(FORMAT_KEY, format);
  } catch {
    // Preferences are a nicety; ignore storage errors.
  }
}

import { CATEGORIES } from '@/types/expense';
import { toISODate } from '@/lib/format';
import { isValidISODate } from '@/lib/validation';
import type { ExportErrors, ExportFormat, ExportOptions } from './types';

export const MAX_FILENAME_LENGTH = 100;

export function createDefaultOptions(format: ExportFormat = 'csv'): ExportOptions {
  return { format, from: '', to: '', categories: [...CATEGORIES], filename: null };
}

/* -------------------------------------------------------------------------- */
/* Date range presets                                                         */
/* -------------------------------------------------------------------------- */

export type RangePresetId = 'all' | 'this-month' | 'last-month' | 'last-30-days' | 'this-year';

export interface RangePreset {
  id: RangePresetId;
  label: string;
  resolve(now: Date): { from: string; to: string };
}

export const RANGE_PRESETS: readonly RangePreset[] = [
  { id: 'all', label: 'All time', resolve: () => ({ from: '', to: '' }) },
  {
    id: 'this-month',
    label: 'This month',
    resolve: (now) => ({
      from: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)),
      to: toISODate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
    }),
  },
  {
    id: 'last-month',
    label: 'Last month',
    resolve: (now) => ({
      from: toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      to: toISODate(new Date(now.getFullYear(), now.getMonth(), 0)),
    }),
  },
  {
    id: 'last-30-days',
    label: 'Last 30 days',
    resolve: (now) => ({
      from: toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)),
      to: toISODate(now),
    }),
  },
  {
    id: 'this-year',
    label: 'This year',
    resolve: (now) => ({
      from: toISODate(new Date(now.getFullYear(), 0, 1)),
      to: toISODate(new Date(now.getFullYear(), 11, 31)),
    }),
  },
];

/** Returns the preset whose range equals the given one, so the UI can highlight it. */
export function matchPreset(from: string, to: string, now: Date): RangePresetId | null {
  const match = RANGE_PRESETS.find((preset) => {
    const range = preset.resolve(now);
    return range.from === from && range.to === to;
  });
  return match?.id ?? null;
}

/* -------------------------------------------------------------------------- */
/* File names                                                                 */
/* -------------------------------------------------------------------------- */

const KNOWN_EXTENSION = /\.(csv|json|pdf)$/i;
// eslint-disable-next-line no-control-regex
const ILLEGAL_CHARS = /[\\/:*?"<>|\u0000-\u001f]/;
const RESERVED_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/** Removes whitespace and a trailing .csv/.json/.pdf the user may have typed. */
export function stripKnownExtension(name: string): string {
  return name.trim().replace(KNOWN_EXTENSION, '').trim();
}

/** Default name that follows the active filters, e.g. expenses-2026-11-01_to_2026-11-30. */
export function suggestFilename(from: string, to: string, now: Date): string {
  if (from && to) return `expenses-${from}_to_${to}`;
  if (from) return `expenses-from-${from}`;
  if (to) return `expenses-until-${to}`;
  return `expenses-${toISODate(now)}`;
}

/** Returns an error message, or `null` when the name is usable on all major OSes. */
export function validateFilename(name: string): string | null {
  const base = stripKnownExtension(name);
  if (!base) return 'Enter a file name.';
  if (base.length > MAX_FILENAME_LENGTH) return `Use ${MAX_FILENAME_LENGTH} characters or fewer.`;
  if (ILLEGAL_CHARS.test(base)) return 'File names can\'t contain \\ / : * ? " < > |';
  if (base.endsWith('.')) return 'File names can\'t end with a dot.';
  if (RESERVED_NAMES.test(base)) return `"${base}" is a reserved file name.`;
  return null;
}

export function buildFilename(name: string, extension: string): string {
  return `${stripKnownExtension(name)}.${extension}`;
}

/** The base name that will actually be used: the custom one, or the suggestion. */
export function resolveFilename(options: ExportOptions, now: Date): string {
  return options.filename ?? suggestFilename(options.from, options.to, now);
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

export function validateOptions(options: ExportOptions): ExportErrors {
  const errors: ExportErrors = {};
  const { from, to, categories, filename } = options;

  if ((from && !isValidISODate(from)) || (to && !isValidISODate(to))) {
    errors.dateRange = 'Enter valid dates.';
  } else if (from && to && from > to) {
    errors.dateRange = 'The start date must be on or before the end date.';
  }

  if (categories.length === 0) errors.categories = 'Select at least one category.';

  if (filename !== null) {
    const problem = validateFilename(filename);
    if (problem) errors.filename = problem;
  }

  return errors;
}

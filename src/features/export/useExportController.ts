'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { CATEGORIES, type Category, type Expense } from '@/types/expense';
import { downloadBlob } from './download';
import { EXPORTERS } from './exporters';
import { hasPdfUnsupportedChars } from './exporters/pdf';
import {
  buildFilename,
  createDefaultOptions,
  matchPreset,
  RANGE_PRESETS,
  suggestFilename,
  validateOptions,
  type RangePresetId,
} from './options';
import { loadPreferredFormat, savePreferredFormat } from './preferences';
import { buildSummary, countByCategory, selectRecords } from './select';
import { ExportError, runExport, type ExportResult } from './service';
import type { ExportFormat, ExportOptions } from './types';

export type ExportStatus =
  | { kind: 'idle' }
  | { kind: 'exporting'; message: string }
  | { kind: 'error'; message: string };

interface State {
  options: ExportOptions;
  status: ExportStatus;
}

type OptionAction =
  | { type: 'format'; format: ExportFormat }
  | { type: 'range'; from?: string; to?: string }
  | { type: 'toggleCategory'; category: Category }
  | { type: 'setCategories'; categories: readonly Category[] }
  | { type: 'filename'; value: string | null };

type Action =
  | OptionAction
  | { type: 'start'; message: string }
  | { type: 'progress'; message: string }
  | { type: 'failure'; message: string }
  | { type: 'idle' };

const IDLE: ExportStatus = { kind: 'idle' };

/**
 * Shortest time the "exporting" state stays visible. CSV/JSON finish instantly, and a
 * loading state that flashes for a few milliseconds looks like a glitch.
 */
const MIN_BUSY_MS = 600;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function applyOption(options: ExportOptions, action: OptionAction): ExportOptions {
  switch (action.type) {
    case 'format':
      return { ...options, format: action.format };
    case 'range':
      return { ...options, from: action.from ?? options.from, to: action.to ?? options.to };
    case 'toggleCategory': {
      const selected = new Set<Category>(options.categories);
      if (selected.has(action.category)) selected.delete(action.category);
      else selected.add(action.category);
      // Keep the canonical category order regardless of click order.
      return { ...options, categories: CATEGORIES.filter((c) => selected.has(c)) };
    }
    case 'setCategories':
      return { ...options, categories: CATEGORIES.filter((c) => action.categories.includes(c)) };
    case 'filename':
      return { ...options, filename: action.value };
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'start':
      return { ...state, status: { kind: 'exporting', message: action.message } };
    case 'progress':
      return state.status.kind === 'exporting'
        ? { ...state, status: { kind: 'exporting', message: action.message } }
        : state;
    case 'failure':
      return { ...state, status: { kind: 'error', message: action.message } };
    case 'idle':
      return { ...state, status: IDLE };
    default:
      // Options are locked while exporting; any edit afterwards dismisses a previous error.
      if (state.status.kind === 'exporting') return state;
      return { options: applyOption(state.options, action), status: IDLE };
  }
}

/** All state and derived data behind the export dialog. Rendering lives in components. */
export function useExportController(expenses: Expense[]) {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    (): State => ({ options: createDefaultOptions(loadPreferredFormat()), status: IDLE }),
  );
  const { options, status } = state;
  const busy = status.kind === 'exporting';

  // Fixed for the lifetime of the dialog so suggested names and presets stay stable.
  const now = useMemo(() => new Date(), []);
  const exporter = EXPORTERS[options.format];

  const records = useMemo(() => selectRecords(expenses, options), [expenses, options]);
  const summary = useMemo(() => buildSummary(records), [records]);
  const categoryCounts = useMemo(
    () => countByCategory(expenses, options.from, options.to),
    [expenses, options.from, options.to],
  );
  const errors = useMemo(() => validateOptions(options), [options]);
  const suggestedFilename = useMemo(
    () => suggestFilename(options.from, options.to, now),
    [options.from, options.to, now],
  );
  const activePreset = useMemo(
    () => matchPreset(options.from, options.to, now),
    [options.from, options.to, now],
  );
  const pdfUnsupportedCount = useMemo(
    () =>
      options.format === 'pdf'
        ? records.reduce((n, record) => n + (hasPdfUnsupportedChars(record.description) ? 1 : 0), 0)
        : 0,
    [options.format, records],
  );

  const baseName = options.filename ?? suggestedFilename;
  const finalFilename = buildFilename(baseName, exporter.extension);
  const firstError = Object.values(errors)[0] ?? null;
  const blockedReason =
    firstError ?? (records.length === 0 ? 'No records match the current filters.' : null);
  const canExport = !busy && blockedReason === null;

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  /** Runs the export and triggers the download. Resolves to `null` if it failed or was blocked. */
  const run = useCallback(async (): Promise<ExportResult | null> => {
    if (!canExport) return null;
    dispatch({ type: 'start', message: 'Preparing data…' });
    try {
      const [result] = await Promise.all([
        runExport({
          expenses,
          options,
          now,
          onProgress: (message) => {
            if (mounted.current) dispatch({ type: 'progress', message });
          },
        }),
        sleep(MIN_BUSY_MS),
      ]);
      downloadBlob(result.blob, result.filename);
      savePreferredFormat(options.format);
      if (mounted.current) dispatch({ type: 'idle' });
      return result;
    } catch (error) {
      console.error('Export failed', error);
      if (mounted.current) {
        dispatch({
          type: 'failure',
          message:
            error instanceof ExportError
              ? error.message
              : `We couldn't generate the ${exporter.label} file. Please try again.`,
        });
      }
      return null;
    }
  }, [canExport, expenses, options, now, exporter.label]);

  const actions = useMemo(
    () => ({
      setFormat: (format: ExportFormat) => dispatch({ type: 'format', format }),
      setFrom: (from: string) => dispatch({ type: 'range', from }),
      setTo: (to: string) => dispatch({ type: 'range', to }),
      applyPreset: (id: RangePresetId) => {
        const preset = RANGE_PRESETS.find((p) => p.id === id);
        if (preset) dispatch({ type: 'range', ...preset.resolve(now) });
      },
      toggleCategory: (category: Category) => dispatch({ type: 'toggleCategory', category }),
      selectAllCategories: () => dispatch({ type: 'setCategories', categories: CATEGORIES }),
      clearCategories: () => dispatch({ type: 'setCategories', categories: [] }),
      setFilename: (value: string) => dispatch({ type: 'filename', value }),
      resetFilename: () => dispatch({ type: 'filename', value: null }),
    }),
    [now],
  );

  return {
    options,
    status,
    busy,
    exporter,
    records,
    summary,
    categoryCounts,
    errors,
    activePreset,
    pdfUnsupportedCount,
    filename: {
      value: baseName,
      suggested: suggestedFilename,
      isCustom: options.filename !== null,
      final: finalFilename,
    },
    blockedReason,
    canExport,
    actions,
    run,
  };
}

export type ExportController = ReturnType<typeof useExportController>;

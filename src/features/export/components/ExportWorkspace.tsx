'use client';

import { useEffect, type FormEvent } from 'react';
import { DownloadIcon, XIcon } from '@/components/icons';
import { useExpenses } from '@/context/ExpensesContext';
import { useToast } from '@/context/ToastContext';
import { formatCurrency } from '@/lib/format';
import { useExportController } from '../useExportController';
import CategoryPicker from './CategoryPicker';
import DateRangeField from './DateRangeField';
import FilenameField from './FilenameField';
import FormatPicker from './FormatPicker';
import PreviewPane from './PreviewPane';
import { AlertIcon, SpinnerIcon } from './icons';

interface ExportWorkspaceProps {
  onClose: () => void;
  /** Lets the dialog shell block Esc / backdrop dismissal while an export is running. */
  onBusyChange: (busy: boolean) => void;
}

function Header({ busy, onClose }: { busy: boolean; onClose: () => void }) {
  return (
    <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
      <div>
        <h2 id="export-title" className="text-lg font-semibold text-slate-900">
          Export data
        </h2>
        <p id="export-description" className="mt-0.5 text-sm text-slate-500">
          Choose a format, narrow down the records and preview them before you download.
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        disabled={busy}
        aria-label="Close export dialog"
        className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <XIcon />
      </button>
    </header>
  );
}

export default function ExportWorkspace({ onClose, onBusyChange }: ExportWorkspaceProps) {
  const { expenses } = useExpenses();
  const { toast } = useToast();
  const {
    options,
    status,
    busy,
    records,
    summary,
    categoryCounts,
    errors,
    activePreset,
    pdfUnsupportedCount,
    filename,
    blockedReason,
    canExport,
    actions,
    run,
  } = useExportController(expenses);

  useEffect(() => {
    onBusyChange(busy);
  }, [busy, onBusyChange]);
  useEffect(() => () => onBusyChange(false), [onBusyChange]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await run();
    if (!result) return;
    toast(
      `Exported ${result.count.toLocaleString('en-US')} record${result.count === 1 ? '' : 's'} to ${result.filename}`,
    );
    onClose();
  }

  if (expenses.length === 0) {
    return (
      <div className="flex h-full flex-col bg-white">
        <Header busy={false} onClose={onClose} />
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-2xl"
          >
            🧾
          </span>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">Nothing to export yet</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Add an expense first, then come back to export your data as CSV, JSON or PDF.
          </p>
          <button type="button" className="btn-secondary mt-6" onClick={onClose} data-autofocus="">
            Close
          </button>
        </div>
      </div>
    );
  }

  const count = summary.count;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex h-full min-h-0 flex-col bg-white">
      <Header busy={busy} onClose={onClose} />

      {busy && (
        <div
          role="progressbar"
          aria-label="Export in progress"
          aria-valuetext={status.kind === 'exporting' ? status.message : undefined}
          className="relative h-1 shrink-0 overflow-hidden bg-indigo-100"
        >
          <div className="absolute inset-y-0 w-2/5 animate-indeterminate rounded-full bg-indigo-600" />
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden">
        {/* Options */}
        <div className="min-w-0 border-b border-slate-200 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <fieldset disabled={busy} className="min-w-0 space-y-6 p-5 sm:p-6">
            <legend className="sr-only">Export options</legend>

            <div>
              <FormatPicker value={options.format} onChange={actions.setFormat} />
              {pdfUnsupportedCount > 0 && (
                <p className="mt-2 flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-inset ring-amber-200">
                  <AlertIcon className="mt-px h-4 w-4 shrink-0" />
                  <span>
                    {pdfUnsupportedCount} description{pdfUnsupportedCount === 1 ? '' : 's'} contain
                    {pdfUnsupportedCount === 1 ? 's' : ''} characters the PDF font can&apos;t draw
                    (such as emoji). They will appear as &quot;?&quot;.
                  </span>
                </p>
              )}
            </div>

            <DateRangeField
              from={options.from}
              to={options.to}
              activePreset={activePreset}
              error={errors.dateRange}
              onFromChange={actions.setFrom}
              onToChange={actions.setTo}
              onPreset={actions.applyPreset}
            />

            <CategoryPicker
              selected={options.categories}
              counts={categoryCounts}
              error={errors.categories}
              onToggle={actions.toggleCategory}
              onSelectAll={actions.selectAllCategories}
              onClear={actions.clearCategories}
            />

            <FilenameField
              value={filename.value}
              extension={options.format}
              isCustom={filename.isCustom}
              finalName={filename.final}
              error={errors.filename}
              onChange={actions.setFilename}
              onReset={actions.resetFilename}
            />
          </fieldset>
        </div>

        {/* Summary + preview */}
        <div className="flex min-h-0 min-w-0 flex-col bg-slate-50 p-5 sm:p-6">
          <PreviewPane records={records} summary={summary} format={options.format} />
        </div>
      </div>

      {status.kind === 'error' && (
        <div
          role="alert"
          className="flex shrink-0 items-start gap-2 border-t border-red-200 bg-red-50 px-5 py-3 text-sm text-red-800 sm:px-6"
        >
          <AlertIcon className="mt-px h-4 w-4 shrink-0" />
          {status.message}
        </div>
      )}

      <footer className="flex shrink-0 flex-col gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p aria-live="polite" className="min-w-0 text-sm">
          {status.kind === 'exporting' ? (
            <span className="flex items-center gap-2 text-indigo-700">
              <SpinnerIcon />
              {status.message}
            </span>
          ) : blockedReason ? (
            <span className={errors.dateRange || errors.categories || errors.filename ? 'text-red-600' : 'text-slate-500'}>
              {blockedReason}
            </span>
          ) : (
            <span className="block truncate text-slate-600">
              <strong className="font-semibold text-slate-900">{count.toLocaleString('en-US')}</strong>{' '}
              record{count === 1 ? '' : 's'} &middot;{' '}
              <strong className="font-semibold text-slate-900">{formatCurrency(summary.total)}</strong>{' '}
              &rarr; <span className="font-mono text-xs">{filename.final}</span>
            </span>
          )}
        </p>

        <div className="flex shrink-0 justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn-primary min-w-[11rem]" disabled={!canExport}>
            {busy ? (
              <>
                <SpinnerIcon />
                Exporting&hellip;
              </>
            ) : (
              <>
                <DownloadIcon className="h-4 w-4" />
                {count > 0 ? `Export ${count.toLocaleString('en-US')} record${count === 1 ? '' : 's'}` : 'Export'}
              </>
            )}
          </button>
        </div>
      </footer>
    </form>
  );
}

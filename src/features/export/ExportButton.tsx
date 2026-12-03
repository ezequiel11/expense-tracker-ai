'use client';

import { DownloadIcon } from '@/components/icons';
import { useExpenses } from '@/context/ExpensesContext';
import { useExport } from './ExportProvider';

/** Opens the export dialog from anywhere in the app. Icon-only on small screens. */
export default function ExportButton() {
  const { openExport, preloadExport } = useExport();
  const { isLoading } = useExpenses();

  return (
    <button
      type="button"
      className="btn-secondary px-2.5 sm:px-4"
      onClick={openExport}
      onPointerEnter={preloadExport}
      onFocus={preloadExport}
      disabled={isLoading}
      aria-haspopup="dialog"
    >
      <DownloadIcon className="h-4 w-4" />
      <span className="sr-only sm:not-sr-only">Export</span>
    </button>
  );
}

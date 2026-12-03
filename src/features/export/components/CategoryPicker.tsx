'use client';

import { CATEGORIES, type Category } from '@/types/expense';
import { CATEGORY_META } from '@/lib/constants';

interface CategoryPickerProps {
  selected: readonly Category[];
  /** Records per category inside the current date range. */
  counts: Record<Category, number>;
  error?: string;
  onToggle: (category: Category) => void;
  onSelectAll: () => void;
  onClear: () => void;
}

export default function CategoryPicker({
  selected,
  counts,
  error,
  onToggle,
  onSelectAll,
  onClear,
}: CategoryPickerProps) {
  const allSelected = selected.length === CATEGORIES.length;
  const noneSelected = selected.length === 0;

  return (
    <div role="group" aria-labelledby="export-categories-label">
      <div className="mb-1 flex items-center justify-between">
        <span id="export-categories-label" className="text-sm font-medium text-slate-700">
          Categories{' '}
          <span className="font-normal text-slate-400">
            ({selected.length}/{CATEGORIES.length})
          </span>
        </span>
        <span className="flex gap-3 text-xs font-medium">
          <button
            type="button"
            onClick={onSelectAll}
            disabled={allSelected}
            className="text-indigo-600 transition hover:text-indigo-700 disabled:cursor-default disabled:text-slate-300"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={noneSelected}
            className="text-indigo-600 transition hover:text-indigo-700 disabled:cursor-default disabled:text-slate-300"
          >
            Clear
          </button>
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const checked = selected.includes(category);
          const count = counts[category];
          return (
            <label key={category} className="cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(category)}
                className="peer sr-only"
              />
              <span
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm transition peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-1 ${
                  checked
                    ? 'border-indigo-500 bg-indigo-50 font-medium text-indigo-800'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                } ${count === 0 ? 'opacity-60' : ''}`}
              >
                <span aria-hidden="true">{CATEGORY_META[category].emoji}</span>
                {category}
                <span className="rounded-full bg-white px-1.5 text-xs font-normal tabular-nums text-slate-500 ring-1 ring-inset ring-slate-200">
                  {count}
                  <span className="sr-only"> records in range</span>
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

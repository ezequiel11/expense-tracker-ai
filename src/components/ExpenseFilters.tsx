'use client';

import { CATEGORIES } from '@/types/expense';
import { DEFAULT_FILTERS, hasActiveFilters, type Filters, type SortKey } from '@/lib/filters';
import { toISODate } from '@/lib/format';
import { SearchIcon } from './icons';

interface ExpenseFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'date-desc', label: 'Newest first' },
  { value: 'date-asc', label: 'Oldest first' },
  { value: 'amount-desc', label: 'Highest amount' },
  { value: 'amount-asc', label: 'Lowest amount' },
];

type Preset = 'month' | '30d' | 'year';

const PRESETS: { id: Preset; label: string }[] = [
  { id: 'month', label: 'This month' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'year', label: 'This year' },
];

export default function ExpenseFilters({ filters, onChange }: ExpenseFiltersProps) {
  function set<K extends keyof Filters>(key: K, value: Filters[K]) {
    onChange({ ...filters, [key]: value });
  }

  function applyPreset(preset: Preset) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    if (preset === 'month') {
      onChange({ ...filters, from: toISODate(new Date(y, m, 1)), to: toISODate(new Date(y, m + 1, 0)) });
    } else if (preset === '30d') {
      onChange({ ...filters, from: toISODate(new Date(y, m, d - 29)), to: toISODate(now) });
    } else {
      onChange({ ...filters, from: toISODate(new Date(y, 0, 1)), to: toISODate(new Date(y, 11, 31)) });
    }
  }

  const invalidRange = Boolean(filters.from && filters.to && filters.from > filters.to);

  return (
    <section aria-label="Filters" className="card p-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <label htmlFor="filter-search" className="label">
            Search
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-search"
              type="search"
              autoComplete="off"
              placeholder="Description, category or amount"
              value={filters.search}
              onChange={(e) => set('search', e.target.value)}
              className="input pl-9"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-category" className="label">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => set('category', e.target.value as Filters['category'])}
            className="input"
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-from" className="label">
            From
          </label>
          <input
            id="filter-from"
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) => set('from', e.target.value)}
            className="input"
          />
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-to" className="label">
            To
          </label>
          <input
            id="filter-to"
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) => set('to', e.target.value)}
            className="input"
          />
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-sort" className="label">
            Sort by
          </label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(e) => set('sort', e.target.value as SortKey)}
            className="input"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Quick range</span>
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.id)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
          >
            {preset.label}
          </button>
        ))}
        {hasActiveFilters(filters) && (
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_FILTERS, sort: filters.sort })}
            className="ml-auto text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Clear filters
          </button>
        )}
      </div>

      {invalidRange && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          The start date must be on or before the end date.
        </p>
      )}
    </section>
  );
}

'use client';

import { RANGE_PRESETS, type RangePresetId } from '../options';

interface DateRangeFieldProps {
  from: string;
  to: string;
  activePreset: RangePresetId | null;
  error?: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onPreset: (id: RangePresetId) => void;
}

export default function DateRangeField({
  from,
  to,
  activePreset,
  error,
  onFromChange,
  onToChange,
  onPreset,
}: DateRangeFieldProps) {
  const describedBy = error ? 'export-range-error' : undefined;

  return (
    <fieldset>
      <legend className="label">Date range</legend>

      <div className="flex flex-wrap gap-1.5">
        {RANGE_PRESETS.map((preset) => {
          const active = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onPreset(preset.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-slate-300 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="export-from" className="mb-1 block text-xs font-medium text-slate-500">
            From
          </label>
          <input
            id="export-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => onFromChange(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={`input ${error ? 'input-error' : ''}`}
          />
        </div>
        <div>
          <label htmlFor="export-to" className="mb-1 block text-xs font-medium text-slate-500">
            To
          </label>
          <input
            id="export-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => onToChange(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={`input ${error ? 'input-error' : ''}`}
          />
        </div>
      </div>

      {error && (
        <p id="export-range-error" role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}

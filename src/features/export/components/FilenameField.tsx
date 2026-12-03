'use client';

import { MAX_FILENAME_LENGTH } from '../options';

interface FilenameFieldProps {
  value: string;
  extension: string;
  /** True once the user typed their own name (as opposed to the generated suggestion). */
  isCustom: boolean;
  /** Full file name including the extension, as it will be saved. */
  finalName: string;
  error?: string;
  onChange: (value: string) => void;
  onReset: () => void;
}

export default function FilenameField({
  value,
  extension,
  isCustom,
  finalName,
  error,
  onChange,
  onReset,
}: FilenameFieldProps) {
  return (
    <div>
      <div className="flex items-end justify-between">
        <label htmlFor="export-filename" className="label">
          File name
        </label>
        {isCustom && (
          <button
            type="button"
            onClick={onReset}
            className="mb-1 text-xs font-medium text-indigo-600 transition hover:text-indigo-700"
          >
            Use suggested name
          </button>
        )}
      </div>

      <div className="flex">
        <input
          id="export-filename"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          maxLength={MAX_FILENAME_LENGTH + 5}
          aria-invalid={Boolean(error)}
          aria-describedby="export-filename-hint"
          className={`input min-w-0 rounded-r-none ${error ? 'input-error' : ''}`}
        />
        <span className="inline-flex items-center rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
          .{extension}
        </span>
      </div>

      {error ? (
        <p id="export-filename-hint" role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      ) : (
        <p id="export-filename-hint" className="mt-1.5 truncate text-xs text-slate-500">
          Saved as <span className="font-mono text-slate-700">{finalName}</span>
        </p>
      )}
    </div>
  );
}

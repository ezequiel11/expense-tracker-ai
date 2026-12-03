'use client';

import type { ComponentType, SVGProps } from 'react';
import { EXPORTERS, EXPORT_FORMATS } from '../exporters';
import type { ExportFormat } from '../types';
import { BracesIcon, CheckIcon, DocumentIcon, TableIcon } from './icons';

const FORMAT_STYLE: Record<
  ExportFormat,
  { Icon: ComponentType<SVGProps<SVGSVGElement>>; tint: string }
> = {
  csv: { Icon: TableIcon, tint: 'bg-emerald-50 text-emerald-600' },
  json: { Icon: BracesIcon, tint: 'bg-amber-50 text-amber-600' },
  pdf: { Icon: DocumentIcon, tint: 'bg-rose-50 text-rose-600' },
};

interface FormatPickerProps {
  value: ExportFormat;
  onChange: (format: ExportFormat) => void;
}

export default function FormatPicker({ value, onChange }: FormatPickerProps) {
  return (
    <fieldset>
      <legend className="label">Format</legend>
      <div className="grid gap-2">
        {EXPORT_FORMATS.map((format) => {
          const exporter = EXPORTERS[format];
          const { Icon, tint } = FORMAT_STYLE[format];
          const selected = value === format;
          return (
            <label key={format} className="block cursor-pointer">
              <input
                type="radio"
                name="export-format"
                value={format}
                checked={selected}
                onChange={() => onChange(format)}
                data-autofocus={selected ? '' : undefined}
                className="peer sr-only"
              />
              <span
                className={`flex items-center gap-3 rounded-xl border p-3 transition peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 ${
                  selected
                    ? 'border-indigo-500 bg-indigo-50/60 ring-1 ring-indigo-500'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tint}`}
                >
                  <Icon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900">
                    {exporter.label}
                    <span className="ml-1.5 text-xs font-normal text-slate-400">
                      .{exporter.extension}
                    </span>
                  </span>
                  <span className="block truncate text-xs text-slate-500">{exporter.description}</span>
                </span>
                {selected && <CheckIcon className="h-5 w-5 shrink-0 text-indigo-600" />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

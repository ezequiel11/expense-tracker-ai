'use client';

import type { Expense } from '@/types/expense';
import { CATEGORY_META } from '@/lib/constants';
import { formatCurrency, formatDate, formatPercent } from '@/lib/format';
import { EXPORT_COLUMNS } from '../columns';
import type { ExportFormat, ExportSummary } from '../types';

/** Rows rendered in the preview table. The export itself always includes every record. */
export const PREVIEW_LIMIT = 100;

interface PreviewPaneProps {
  records: Expense[];
  summary: ExportSummary;
  format: ExportFormat;
}

export default function PreviewPane({ records, summary, format }: PreviewPaneProps) {
  const visible = records.slice(0, PREVIEW_LIMIT);
  // CSV and JSON contain raw values (ISO dates, plain numbers); the PDF is formatted for reading.
  const showRawValues = format !== 'pdf';

  const stats = [
    { label: 'Records', value: summary.count.toLocaleString('en-US') },
    { label: 'Total amount', value: formatCurrency(summary.total) },
    { label: 'Average', value: formatCurrency(summary.average) },
  ];

  return (
    <section aria-label="Export preview" className="flex min-h-0 min-w-0 flex-col gap-4">
      <dl className="grid shrink-0 grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <dt className="text-xs font-medium text-slate-500">{stat.label}</dt>
            <dd className="mt-1 truncate text-lg font-bold tabular-nums text-slate-900">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      {summary.byCategory.length > 0 && (
        <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 text-xs text-slate-500">
            <span className="font-medium">By category</span>
            {summary.firstDate && summary.lastDate && (
              <span>
                {formatDate(summary.firstDate)} &ndash; {formatDate(summary.lastDate)}
              </span>
            )}
          </div>
          <div
            role="img"
            aria-label="Share of spending by category"
            className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-100"
          >
            {summary.byCategory.map((row) => (
              <div
                key={row.category}
                title={`${row.category}: ${formatCurrency(row.total)}`}
                style={{
                  width: `${row.percent}%`,
                  backgroundColor: CATEGORY_META[row.category].color,
                }}
              />
            ))}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            {summary.byCategory.map((row) => (
              <li key={row.category} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: CATEGORY_META[row.category].color }}
                />
                {row.category}
                <span className="tabular-nums text-slate-400">{formatPercent(row.percent)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex min-h-[16rem] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:min-h-0 lg:flex-1">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">Preview</span>
          <span aria-live="polite">
            {records.length > PREVIEW_LIMIT
              ? `Showing first ${PREVIEW_LIMIT} of ${records.length.toLocaleString('en-US')} records`
              : `${records.length.toLocaleString('en-US')} record${records.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {records.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-xl"
            >
              🔍
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-900">No records to export</p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Nothing matches the current filters. Try a wider date range or select more categories.
            </p>
          </div>
        ) : (
          <div className="max-h-72 min-h-0 flex-1 overflow-auto lg:max-h-none">
            <table
              className={`w-full border-collapse text-left ${
                showRawValues ? 'font-mono text-xs' : 'text-sm'
              }`}
            >
              <caption className="sr-only">Records that will be exported</caption>
              <thead className="sticky top-0 bg-slate-100 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {EXPORT_COLUMNS.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={`px-4 py-2 font-semibold ${column.align === 'right' ? 'text-right' : ''}`}
                    >
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((record) => (
                  <tr key={record.id} className="transition hover:bg-slate-50">
                    {EXPORT_COLUMNS.map((column) => (
                      <td
                        key={column.key}
                        className={`px-4 py-2 ${
                          column.align === 'right' ? 'text-right tabular-nums' : ''
                        } ${
                          column.key === 'description'
                            ? 'max-w-[14rem] truncate'
                            : 'whitespace-nowrap'
                        }`}
                      >
                        {showRawValues ? column.raw(record) : column.display(record)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

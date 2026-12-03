import type { jsPDF } from 'jspdf';
import type { CellHookData } from 'jspdf-autotable';
import { CATEGORIES } from '@/types/expense';
import { formatCurrency, formatDate, formatPercent } from '@/lib/format';
import { EXPORT_COLUMNS } from '../columns';
import type { ExportJob, Exporter } from '../types';

const MIME_TYPE = 'application/pdf';

/* -------------------------------------------------------------------------- */
/* Text safety                                                                */
/* -------------------------------------------------------------------------- */

// jsPDF's built-in fonts only cover Latin-1, so anything else would render as garbage.
// Code points are compared numerically on purpose: no invisible characters in the source.

/** Zero-width spaces/joiners, direction marks, word joiner and emoji variation selectors. */
const isInvisible = (cp: number) =>
  (cp >= 0x200b && cp <= 0x200f) || cp === 0x2060 || (cp >= 0xfe00 && cp <= 0xfe0f);

/** Control characters plus the "fancy" spaces ICU puts in formatted dates. */
const isSpaceLike = (cp: number) =>
  cp < 0x20 ||
  cp === 0x7f ||
  (cp >= 0x2000 && cp <= 0x200a) ||
  cp === 0x202f ||
  cp === 0x205f ||
  cp === 0x3000;

const isLatin1Printable = (cp: number) =>
  (cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0xff);

function sanitize(value: string): { text: string; replaced: boolean } {
  let text = '';
  let replaced = false;
  for (const char of value.normalize('NFC')) {
    const cp = char.codePointAt(0) ?? 0;
    if (isInvisible(cp)) continue;
    if (isSpaceLike(cp)) text += ' ';
    else if (isLatin1Printable(cp)) text += char;
    else {
      text += '?';
      replaced = true;
    }
  }
  return { text, replaced };
}

/** Replaces characters the PDF font cannot draw (emoji, CJK, ...) with "?". */
export function toPdfSafeText(value: string): string {
  return sanitize(value).text;
}

/** True when `toPdfSafeText` would have to replace something. */
export function hasPdfUnsupportedChars(value: string): boolean {
  return sanitize(value).replaced;
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

type RGB = [number, number, number];

const MARGIN = 14; // mm
const COLORS = {
  ink: [15, 23, 42] as RGB, // slate-900
  muted: [100, 116, 139] as RGB, // slate-500
  faint: [148, 163, 184] as RGB, // slate-400
  accent: [79, 70, 229] as RGB, // indigo-600
  accentSoft: [238, 242, 255] as RGB, // indigo-50
  zebra: [248, 250, 252] as RGB, // slate-50
  rule: [226, 232, 240] as RGB, // slate-200
  footer: [241, 245, 249] as RGB, // slate-100
};

type DocWithTable = jsPDF & { lastAutoTable?: { finalY: number } };

/**
 * autoTable only applies `columnStyles.halign` to body cells, so header and footer cells of
 * numeric columns are right-aligned here to line up with their values.
 */
const alignRight = (...columns: number[]) => ({
  didParseCell: (data: CellHookData) => {
    if (columns.includes(data.column.index)) data.cell.styles.halign = 'right';
  },
});

function periodLabel({ filters, summary }: ExportJob): string {
  const { from, to } = filters;
  if (from && to) return `${formatDate(from)} - ${formatDate(to)}`;
  if (from) return `From ${formatDate(from)}`;
  if (to) return `Until ${formatDate(to)}`;
  if (summary.firstDate && summary.lastDate) {
    return `All dates (${formatDate(summary.firstDate)} - ${formatDate(summary.lastDate)})`;
  }
  return 'All dates';
}

function categoriesLabel({ filters }: ExportJob): string {
  return filters.categories.length === CATEGORIES.length
    ? 'All categories'
    : filters.categories.join(', ');
}

export const pdfExporter: Exporter = {
  format: 'pdf',
  label: 'PDF',
  description: 'Print-ready report with a summary',
  extension: 'pdf',
  mimeType: MIME_TYPE,

  async export(job) {
    const { records, summary, generatedAt, onProgress } = job;
    const safe = toPdfSafeText;

    // The PDF engine is large, so it is only downloaded when someone actually exports a PDF.
    onProgress?.('Loading PDF engine…');
    const [{ jsPDF: PDFDocument }, { default: autoTable }] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
    ]);

    onProgress?.('Rendering report…');
    const doc: DocWithTable = new PDFDocument({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const contentWidth = pageWidth - MARGIN * 2;
    const tableMargin = { left: MARGIN, right: MARGIN, bottom: 18 };

    doc.setProperties({
      title: 'Expense Report',
      subject: 'Expense export',
      creator: 'ExpenseTracker',
    });

    /* ---- Title block ---- */
    let y = MARGIN + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...COLORS.ink);
    doc.text('Expense Report', MARGIN, y);

    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.muted);
    const generated = generatedAt.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    // Sanitize line by line: the sanitizer turns control characters (including "\n") into spaces.
    const metaLines = [
      `Period: ${periodLabel(job)}`,
      `Categories: ${categoriesLabel(job)}`,
      `Generated: ${generated}`,
    ].flatMap((line) => doc.splitTextToSize(safe(line), contentWidth) as string[]);
    doc.text(metaLines, MARGIN, y);
    y += metaLines.length * 4.6 + 5;

    /* ---- Summary tiles ---- */
    const tiles = [
      { label: 'RECORDS', value: String(summary.count) },
      { label: 'TOTAL SPENT', value: formatCurrency(summary.total) },
      { label: 'AVERAGE', value: formatCurrency(summary.average) },
    ];
    const gap = 4;
    const tileWidth = (contentWidth - gap * (tiles.length - 1)) / tiles.length;
    const tileHeight = 19;
    tiles.forEach((tile, index) => {
      const x = MARGIN + index * (tileWidth + gap);
      doc.setFillColor(...COLORS.accentSoft);
      doc.roundedRect(x, y, tileWidth, tileHeight, 2, 2, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...COLORS.muted);
      doc.text(tile.label, x + 4, y + 6.5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(...COLORS.ink);
      doc.text(tile.value, x + 4, y + 14.5);
    });
    y += tileHeight + 10;

    const heading = (text: string) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...COLORS.ink);
      doc.text(text, MARGIN, y);
      y += 3;
    };

    const sharedStyles = {
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.2, textColor: COLORS.ink },
      headStyles: { fillColor: COLORS.accent, textColor: 255, fontStyle: 'bold' as const },
      footStyles: { fillColor: COLORS.footer, textColor: COLORS.ink, fontStyle: 'bold' as const },
      alternateRowStyles: { fillColor: COLORS.zebra },
    };

    /* ---- Spending by category ---- */
    heading('Spending by category');
    autoTable(doc, {
      ...sharedStyles,
      startY: y,
      margin: tableMargin,
      theme: 'striped',
      head: [['Category', 'Records', 'Total', 'Share']],
      body: summary.byCategory.map((row) => [
        row.category,
        String(row.count),
        formatCurrency(row.total),
        formatPercent(row.percent),
      ]),
      foot: [['Total', String(summary.count), formatCurrency(summary.total), '100%']],
      showFoot: 'lastPage',
      ...alignRight(1, 2, 3),
    });

    /* ---- Expense details ---- */
    y = (doc.lastAutoTable?.finalY ?? y) + 11;
    if (y > pageHeight - 55) {
      doc.addPage();
      y = MARGIN + 4;
    }
    heading(`Expense details (${summary.count})`);
    autoTable(doc, {
      ...sharedStyles,
      startY: y,
      margin: tableMargin,
      theme: 'striped',
      head: [EXPORT_COLUMNS.map((column) => column.header)],
      body: records.map((record) => EXPORT_COLUMNS.map((column) => safe(column.display(record)))),
      foot: [
        [
          { content: 'Total', colSpan: 3, styles: { halign: 'right' } },
          formatCurrency(summary.total),
        ],
      ],
      showFoot: 'lastPage',
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 34 },
        3: { cellWidth: 28 },
      },
      ...alignRight(3),
    });

    /* ---- Page footers ("Page X of Y") ---- */
    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setDrawColor(...COLORS.rule);
      doc.line(MARGIN, pageHeight - 12, pageWidth - MARGIN, pageHeight - 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.faint);
      doc.text('ExpenseTracker', MARGIN, pageHeight - 7.5);
      doc.text(`Page ${page} of ${pageCount}`, pageWidth - MARGIN, pageHeight - 7.5, {
        align: 'right',
      });
    }

    return new Blob([doc.output('arraybuffer')], { type: MIME_TYPE });
  },
};

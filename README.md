# Expense Tracker

Personal expense tracking app built with Next.js 14 (App Router), TypeScript and Tailwind CSS. Data is stored in the browser's `localStorage` (demo only — no backend).

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check:

```bash
npm run typecheck && npm run lint && npm run build && npm start
```

## Features

- Add / edit / delete expenses (date, amount, category, description) with inline validation
- Categories: Food, Transportation, Entertainment, Shopping, Bills, Other
- Expense list with search, category filter, date range (+ quick ranges) and sorting
- Dashboard: total, this month (vs. last month), top category, average; donut chart by category; 6-month bar chart; recent expenses
- **Export dialog** (header → Export): CSV, JSON or PDF; date range with presets; category filter with per-category counts; live summary and data preview; custom file name (auto-suggested from the filters); loading and error states. The PDF engine (jsPDF) is lazy-loaded the first time it is used.
- Responsive layout, loading skeletons, toasts, error boundary, empty states
- "Load sample data" button to populate demo data

## Manual test checklist

1. Open `/` → empty state. Click **Load sample data** → cards and charts populate.
2. Click **Add expense** → submit empty form → errors on amount, category, description.
   Try `abc`, `0`, `12.345` as amount (all rejected); `12.50` is accepted.
3. Add an expense → toast appears, it shows first in **Expenses** (sorted newest first).
4. Edit (pencil) → change amount/category → **Save changes** → list and dashboard update.
5. Delete (trash) → confirm dialog → expense removed. Cancel / `Esc` keeps it.
6. **Expenses** page: search by text, filter by category, set From/To dates, use quick ranges, change sorting.
   Set From after To → warning shown. **Clear filters** resets.
7. Click **Export** in the header (any page) → dialog opens with summary + preview of all records.
   - Switch **CSV / JSON / PDF** → the extension next to the file name and the preview style change.
   - Pick a date range (presets or From/To) and toggle categories → record count, totals and preview update live.
     From after To, no categories, or an invalid file name (`a/b`, `CON`) → inline error and **Export** is disabled.
   - Type a custom file name (**Use suggested name** restores the generated one).
   - Click **Export N records** → progress bar + "Exporting…" state, then the file downloads and a toast confirms it.
   - `Esc`, **Cancel**, × or a click on the backdrop closes the dialog (blocked while an export is running).
8. Reload the page → data persists. **Delete all data** clears it.
9. Resize to mobile width → layout adapts (stacked cards, compact nav, full-screen export dialog).

## Structure

```
src/
  app/            routes (dashboard, /expenses), layout, error & not-found
  components/     UI (forms, list, filters, charts, modals)
  context/        ExpensesContext (state + localStorage), ToastContext
  features/export/  advanced export feature (self-contained)
    exporters/      one Exporter per format (csv, json, pdf) + registry
    components/     dialog UI (format picker, date range, categories, file name, preview)
    options.ts      defaults, date presets, file name rules, validation
    select.ts       filtering, per-category counts, summary
    service.ts      validate → select → summarize → serialize pipeline
    useExportController.ts  reducer-based state for the dialog
  lib/            validation, analytics, filters, storage, formatting
  types/          shared types
```

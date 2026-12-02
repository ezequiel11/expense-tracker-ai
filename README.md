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
- CSV export (`Date,Category,Amount,Description`): **Export Data** on the dashboard exports all expenses; **Export CSV** on `/expenses` respects active filters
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
7. Dashboard **Export Data** → `expenses-YYYY-MM-DD.csv` downloads with all expenses (newest first).
   On `/expenses`, **Export CSV** downloads only the filtered rows.
8. Reload the page → data persists. **Delete all data** clears it.
9. Resize to mobile width → layout adapts (stacked cards, compact nav).

## Structure

```
src/
  app/            routes (dashboard, /expenses), layout, error & not-found
  components/     UI (forms, list, filters, charts, modals)
  context/        ExpensesContext (state + localStorage), ToastContext
  lib/            validation, analytics, filters, export, storage, formatting
  types/          shared types
```

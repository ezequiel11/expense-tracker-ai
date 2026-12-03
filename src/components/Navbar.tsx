'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useExpenses } from '@/context/ExpensesContext';
import { ExportButton } from '@/features/export';
import { ChartIcon, PlusIcon } from './icons';

const LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/expenses', label: 'Expenses' },
];

export default function Navbar() {
  const pathname = usePathname() ?? '';
  const { openForm } = useExpenses();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-8">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <ChartIcon className="h-5 w-5" />
            </span>
            <span className="hidden sm:inline">ExpenseTracker</span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            {LINKS.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-lg px-2 py-2 text-sm font-medium transition sm:px-3 ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ExportButton />
          {/* Icon-only below 370px so the header never outgrows a 360px phone. */}
          <button
            type="button"
            className="btn-primary px-2.5 min-[370px]:px-4"
            onClick={() => openForm()}
            aria-label="Add expense"
          >
            <PlusIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Add expense</span>
            <span className="hidden min-[370px]:inline sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}

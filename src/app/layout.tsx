import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ToastProvider } from '@/context/ToastContext';
import { ExpensesProvider } from '@/context/ExpensesContext';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'Expense Tracker',
  description: 'Track, filter and analyze your personal expenses.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <ExpensesProvider>
            <AppShell>{children}</AppShell>
          </ExpensesProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

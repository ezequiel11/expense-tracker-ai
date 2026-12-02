import type { Category } from '@/types/expense';

export const STORAGE_KEY = 'expense-tracker:v1';

interface CategoryMeta {
  emoji: string;
  /** Hex color used in charts. */
  color: string;
  /** Tailwind classes for badges (kept as literals so Tailwind can detect them). */
  badge: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Food: { emoji: '🍔', color: '#f97316', badge: 'bg-orange-50 text-orange-700 ring-orange-200' },
  Transportation: { emoji: '🚗', color: '#3b82f6', badge: 'bg-blue-50 text-blue-700 ring-blue-200' },
  Entertainment: { emoji: '🎬', color: '#a855f7', badge: 'bg-purple-50 text-purple-700 ring-purple-200' },
  Shopping: { emoji: '🛍️', color: '#ec4899', badge: 'bg-pink-50 text-pink-700 ring-pink-200' },
  Bills: { emoji: '🧾', color: '#f59e0b', badge: 'bg-amber-50 text-amber-700 ring-amber-200' },
  Other: { emoji: '📦', color: '#64748b', badge: 'bg-slate-100 text-slate-700 ring-slate-200' },
};

export const MAX_AMOUNT = 1_000_000;
export const MAX_DESCRIPTION_LENGTH = 100;

import type { Category } from '@/types/expense';
import { CATEGORY_META } from '@/lib/constants';

export default function CategoryBadge({ category }: { category: Category }) {
  const meta = CATEGORY_META[category];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.badge}`}
    >
      <span aria-hidden="true">{meta.emoji}</span>
      {category}
    </span>
  );
}

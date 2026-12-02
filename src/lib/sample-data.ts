import { CATEGORIES, type Category, type Expense } from '@/types/expense';
import { toISODate } from './format';

const TEMPLATES: Record<Category, { desc: string; min: number; max: number }[]> = {
  Food: [
    { desc: 'Grocery run', min: 40, max: 130 },
    { desc: 'Lunch with coworkers', min: 12, max: 32 },
    { desc: 'Coffee & pastry', min: 4, max: 14 },
    { desc: 'Dinner takeout', min: 18, max: 55 },
  ],
  Transportation: [
    { desc: 'Gas station', min: 30, max: 65 },
    { desc: 'Rideshare', min: 9, max: 35 },
    { desc: 'Metro pass', min: 20, max: 40 },
  ],
  Entertainment: [
    { desc: 'Movie tickets', min: 14, max: 40 },
    { desc: 'Streaming subscription', min: 9, max: 20 },
    { desc: 'Concert', min: 50, max: 140 },
  ],
  Shopping: [
    { desc: 'Clothing', min: 25, max: 120 },
    { desc: 'Home supplies', min: 15, max: 80 },
    { desc: 'Electronics accessory', min: 12, max: 90 },
  ],
  Bills: [
    { desc: 'Electricity bill', min: 60, max: 140 },
    { desc: 'Internet', min: 55, max: 75 },
    { desc: 'Phone plan', min: 35, max: 60 },
  ],
  Other: [
    { desc: 'Pharmacy', min: 8, max: 45 },
    { desc: 'Gift', min: 20, max: 70 },
  ],
};

/** Deterministic pseudo-random generator so sample data is stable per day. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createSampleExpenses(count = 45, now = new Date()): Expense[] {
  const rand = mulberry32(now.getFullYear() * 1000 + now.getMonth() * 31 + now.getDate());
  const stamp = new Date().toISOString();
  const weights: Category[] = ['Food', 'Food', 'Food', 'Transportation', 'Transportation', 'Bills', 'Shopping', 'Entertainment', 'Other'];

  return Array.from({ length: count }, () => {
    const category = weights[Math.floor(rand() * weights.length)] ?? CATEGORIES[0];
    const options = TEMPLATES[category];
    const t = options[Math.floor(rand() * options.length)];
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - Math.floor(rand() * 150));
    return {
      id: makeId(),
      date: toISODate(date),
      amount: Math.round((t.min + rand() * (t.max - t.min)) * 100) / 100,
      category,
      description: t.desc,
      createdAt: stamp,
      updatedAt: stamp,
    };
  });
}

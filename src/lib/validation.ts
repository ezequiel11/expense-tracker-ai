import { CATEGORIES, type Category, type ExpenseInput } from '@/types/expense';
import { MAX_AMOUNT, MAX_DESCRIPTION_LENGTH } from './constants';

export interface ExpenseFormValues {
  date: string;
  amount: string;
  category: Category | '';
  description: string;
}

export type ExpenseFormErrors = Partial<Record<keyof ExpenseFormValues, string>>;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const AMOUNT_RE = /^\d+(\.\d{1,2})?$/;

export function isValidISODate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function validateExpenseForm(values: ExpenseFormValues): {
  errors: ExpenseFormErrors;
  data: ExpenseInput | null;
} {
  const errors: ExpenseFormErrors = {};

  if (!values.date) errors.date = 'Date is required.';
  else if (!isValidISODate(values.date)) errors.date = 'Enter a valid date.';

  const rawAmount = values.amount.trim().replace(/,/g, '');
  let amount = 0;
  if (!rawAmount) {
    errors.amount = 'Amount is required.';
  } else if (!AMOUNT_RE.test(rawAmount)) {
    errors.amount = 'Enter a valid amount (max 2 decimals).';
  } else {
    amount = Number(rawAmount);
    if (amount <= 0) errors.amount = 'Amount must be greater than 0.';
    else if (amount > MAX_AMOUNT) errors.amount = `Amount cannot exceed ${MAX_AMOUNT.toLocaleString('en-US')}.`;
  }

  if (!values.category || !CATEGORIES.includes(values.category)) {
    errors.category = 'Select a category.';
  }

  const description = values.description.trim();
  if (!description) errors.description = 'Description is required.';
  else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0) return { errors, data: null };

  return {
    errors,
    data: {
      date: values.date,
      amount,
      category: values.category as Category,
      description,
    },
  };
}

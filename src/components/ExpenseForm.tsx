'use client';

import { useState, type FormEvent } from 'react';
import { CATEGORIES, type Expense, type ExpenseInput } from '@/types/expense';
import { CATEGORY_META, MAX_DESCRIPTION_LENGTH } from '@/lib/constants';
import { todayISO } from '@/lib/format';
import {
  validateExpenseForm,
  type ExpenseFormErrors,
  type ExpenseFormValues,
} from '@/lib/validation';

interface ExpenseFormProps {
  expense?: Expense;
  onSubmit: (data: ExpenseInput) => void;
  onCancel: () => void;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

export default function ExpenseForm({ expense, onSubmit, onCancel }: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormValues>(() =>
    expense
      ? {
          date: expense.date,
          amount: expense.amount.toFixed(2),
          category: expense.category,
          description: expense.description,
        }
      : { date: todayISO(), amount: '', category: '', description: '' },
  );
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function update<K extends keyof ExpenseFormValues>(key: K, value: ExpenseFormValues[K]) {
    const next: ExpenseFormValues = { ...values, [key]: value };
    setValues(next);
    // After the first submit attempt, re-validate live so errors clear as the user fixes them.
    if (submitted) setErrors(validateExpenseForm(next).errors);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const result = validateExpenseForm(values);
    setErrors(result.errors);
    if (result.data) onSubmit(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 px-5 py-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="expense-amount" className="label">
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
              $
            </span>
            <input
              id="expense-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              placeholder="0.00"
              value={values.amount}
              onChange={(e) => update('amount', e.target.value)}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              className={`input pl-7 ${errors.amount ? 'input-error' : ''}`}
            />
          </div>
          <FieldError id="expense-amount-error" message={errors.amount} />
        </div>

        <div>
          <label htmlFor="expense-date" className="label">
            Date
          </label>
          <input
            id="expense-date"
            type="date"
            value={values.date}
            onChange={(e) => update('date', e.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'expense-date-error' : undefined}
            className={`input ${errors.date ? 'input-error' : ''}`}
          />
          <FieldError id="expense-date-error" message={errors.date} />
        </div>
      </div>

      <fieldset>
        <legend className="label">Category</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CATEGORIES.map((category) => (
            <label key={category} className="cursor-pointer">
              <input
                type="radio"
                name="expense-category"
                value={category}
                checked={values.category === category}
                onChange={() => update('category', category)}
                className="peer sr-only"
              />
              <span className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 peer-checked:border-indigo-500 peer-checked:bg-indigo-50 peer-checked:font-medium peer-checked:text-indigo-700 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500">
                <span aria-hidden="true">{CATEGORY_META[category].emoji}</span>
                {category}
              </span>
            </label>
          ))}
        </div>
        <FieldError id="expense-category-error" message={errors.category} />
      </fieldset>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="expense-description" className="label">
            Description
          </label>
          <span
            className={`mb-1 text-xs ${
              values.description.trim().length > MAX_DESCRIPTION_LENGTH ? 'text-red-600' : 'text-slate-400'
            }`}
          >
            {values.description.trim().length}/{MAX_DESCRIPTION_LENGTH}
          </span>
        </div>
        <input
          id="expense-description"
          type="text"
          autoComplete="off"
          placeholder="e.g. Weekly groceries"
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'expense-description-error' : undefined}
          className={`input ${errors.description ? 'input-error' : ''}`}
        />
        <FieldError id="expense-description-error" message={errors.description} />
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {expense ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  );
}

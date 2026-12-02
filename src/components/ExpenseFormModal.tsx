'use client';

import type { ExpenseInput } from '@/types/expense';
import { useExpenses } from '@/context/ExpensesContext';
import { useToast } from '@/context/ToastContext';
import Modal from './Modal';
import ExpenseForm from './ExpenseForm';

export default function ExpenseFormModal() {
  const { formTarget, closeForm, addExpense, updateExpense } = useExpenses();
  const { toast } = useToast();

  if (!formTarget) return null;
  const editing = formTarget === 'new' ? undefined : formTarget;

  function handleSubmit(data: ExpenseInput) {
    if (editing) {
      updateExpense(editing.id, data);
      toast('Expense updated');
    } else {
      addExpense(data);
      toast('Expense added');
    }
    closeForm();
  }

  return (
    <Modal title={editing ? 'Edit expense' : 'Add expense'} onClose={closeForm}>
      <ExpenseForm
        key={editing?.id ?? 'new'}
        expense={editing}
        onSubmit={handleSubmit}
        onCancel={closeForm}
      />
    </Modal>
  );
}

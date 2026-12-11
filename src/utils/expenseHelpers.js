export const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Health', 'Entertainment', 'Other']

export function createExpenseId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function validateExpenseInput({ title, amount, category, date }) {
  const errors = {}
  if (!title || String(title).trim().length === 0) errors.title = 'Title is required.'
  const num = Number(amount)
  if (amount === '' || amount === null || amount === undefined || Number.isNaN(num)) {
    errors.amount = 'Amount is required.'
  } else if (num <= 0) {
    errors.amount = 'Amount must be a positive number.'
  }
  if (!category || !CATEGORIES.includes(category)) errors.category = 'Category is required.'
  if (!date) errors.date = 'Date is required.'
  return errors
}

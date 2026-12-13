export const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Health', 'Entertainment', 'Other']

export const MAX_TITLE_LENGTH = 80
export const MAX_NOTES_LENGTH = 200
export const MAX_AMOUNT = 1000000000

// Plain money input: whole numbers or up to two decimal places (e.g. 12, 12.5, .5).
const MONEY_PATTERN = /^(\d+(\.\d{1,2})?|\.\d{1,2})$/

export function createExpenseId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

export function validateExpenseInput({ title, amount, category, date, notes } = {}) {
  const errors = {}

  const titleText = typeof title === 'string' ? title.trim() : ''
  if (!titleText) {
    errors.title = 'Title is required.'
  } else if (titleText.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`
  }

  const amountText = amount === null || amount === undefined ? '' : String(amount).trim()
  const amountValue = Number(amountText)
  if (!amountText) {
    errors.amount = 'Amount is required.'
  } else if (Number.isNaN(amountValue) || !Number.isFinite(amountValue)) {
    errors.amount = 'Enter a valid amount.'
  } else if (amountValue <= 0) {
    errors.amount = 'Amount must be greater than zero.'
  } else if (!MONEY_PATTERN.test(amountText)) {
    errors.amount = 'Enter a valid amount with up to 2 decimal places.'
  } else if (amountValue > MAX_AMOUNT) {
    errors.amount = 'Amount is too large.'
  }

  if (!category) {
    errors.category = 'Category is required.'
  } else if (!CATEGORIES.includes(category)) {
    errors.category = 'Select a valid category.'
  }

  if (!date) {
    errors.date = 'Date is required.'
  } else if (!isValidDateString(date)) {
    errors.date = 'Enter a valid date.'
  }

  if (notes !== null && notes !== undefined) {
    const notesText = String(notes).trim()
    if (notesText.length > MAX_NOTES_LENGTH) {
      errors.notes = `Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`
    }
  }

  return errors
}

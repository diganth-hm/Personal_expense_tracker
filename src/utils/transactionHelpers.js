import { CATEGORIES } from './expenseHelpers.js'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function isValidFilterDate(value) {
  return typeof value === 'string' && DATE_PATTERN.test(value)
}

export function isInvalidDateRange(startDate, endDate) {
  return Boolean(
    isValidFilterDate(startDate) &&
      isValidFilterDate(endDate) &&
      startDate > endDate,
  )
}

export function getCategoryOptions(expenses = []) {
  const knownCategories = new Set(CATEGORIES.map((category) => category.toLowerCase()))
  const extras = []

  for (const expense of expenses) {
    const category = typeof expense?.category === 'string' ? expense.category.trim() : ''
    const categoryKey = category.toLowerCase()

    if (!category || knownCategories.has(categoryKey)) continue
    if (extras.some((extra) => extra.toLowerCase() === categoryKey)) continue

    extras.push(category)
  }

  return [...CATEGORIES, ...extras]
}

export function filterTransactions(expenses = [], filters = {}) {
  const {
    searchText = '',
    category = 'All',
    startDate = '',
    endDate = '',
  } = filters

  if (isInvalidDateRange(startDate, endDate)) return []

  const query = searchText.trim().toLowerCase()
  const categoryQuery = category.trim().toLowerCase()

  return [...expenses]
    .filter((expense) => {
      if (!query) return true
      return String(expense.title ?? '').toLowerCase().includes(query)
    })
    .filter((expense) => {
      if (!categoryQuery || categoryQuery === 'all') return true
      return String(expense.category ?? '').toLowerCase() === categoryQuery
    })
    .filter((expense) => {
      if (!isValidFilterDate(startDate)) return true
      return isValidFilterDate(expense.date) && expense.date >= startDate
    })
    .filter((expense) => {
      if (!isValidFilterDate(endDate)) return true
      return isValidFilterDate(expense.date) && expense.date <= endDate
    })
    .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
}

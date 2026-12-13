import { CATEGORIES } from './expenseHelpers.js'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function pad(value) {
  return String(value).padStart(2, '0')
}

// Treat missing, negative, non-numeric, and non-finite amounts as zero.
export function toAmount(value) {
  const amount = Number(value)
  return Number.isFinite(amount) && amount > 0 ? amount : 0
}

// Map legacy or unknown categories into the shared category list.
export function normalizeCategory(category) {
  if (typeof category !== 'string') return 'Other'
  const trimmed = category.trim()
  if (!trimmed) return 'Other'
  const known = CATEGORIES.find((item) => item.toLowerCase() === trimmed.toLowerCase())
  return known || 'Other'
}

export function getMonthKeyFromDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

// Return the YYYY-MM month key for a valid YYYY-MM-DD expense date.
export function getExpenseMonthKey(dateString) {
  if (typeof dateString !== 'string') return ''
  const value = dateString.trim()
  if (!DATE_PATTERN.test(value)) return ''
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  const isRealDate =
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  return isRealDate ? value.slice(0, 7) : ''
}

export function getLastSixMonths(referenceDate = new Date()) {
  const base =
    referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime())
      ? referenceDate
      : new Date()
  const months = []

  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(base.getFullYear(), base.getMonth() - i, 1)
    months.push({
      key: getMonthKeyFromDate(date),
      label: date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      fullLabel: date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    })
  }

  return months
}

export function getCategoryTotals(expenses = []) {
  const totals = new Map()

  for (const expense of expenses) {
    const name = normalizeCategory(expense?.category)
    const entry = totals.get(name) || { name, value: 0, count: 0 }
    entry.value += toAmount(expense?.amount)
    entry.count += 1
    totals.set(name, entry)
  }

  return [...totals.values()]
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
}

export function getHighestCategory(categoryTotals = []) {
  if (categoryTotals.length === 0) return null

  return [...categoryTotals].sort(
    (a, b) => b.value - a.value || a.name.localeCompare(b.name),
  )[0]
}

export function getMonthlySpending(expenses = [], referenceDate = new Date()) {
  const months = getLastSixMonths(referenceDate)
  const totals = new Map(months.map((month) => [month.key, { total: 0, count: 0 }]))

  for (const expense of expenses) {
    const key = getExpenseMonthKey(expense?.date)
    if (!key || !totals.has(key)) continue
    const entry = totals.get(key)
    entry.total += toAmount(expense?.amount)
    entry.count += 1
  }

  // Every month is returned, including months with zero spending.
  return months.map((month) => {
    const entry = totals.get(month.key)
    return {
      key: month.key,
      month: month.label,
      fullLabel: month.fullLabel,
      total: entry.total,
      count: entry.count,
    }
  })
}

export function getHighestMonth(monthlyData = []) {
  const monthsWithSpending = monthlyData.filter((month) => month.total > 0)
  if (monthsWithSpending.length === 0) return null

  // Highest total wins; on a tie, the most recent month is shown.
  return [...monthsWithSpending].sort(
    (a, b) => b.total - a.total || b.key.localeCompare(a.key),
  )[0]
}

export function getReportSummary(expenses = [], referenceDate = new Date()) {
  const totalExpenses = expenses.reduce((sum, expense) => sum + toAmount(expense?.amount), 0)
  const currentMonthKey = getMonthKeyFromDate(referenceDate)

  const monthTotal = expenses
    .filter((expense) => getExpenseMonthKey(expense?.date) === currentMonthKey)
    .reduce((sum, expense) => sum + toAmount(expense?.amount), 0)

  const categoryTotals = getCategoryTotals(expenses)
  const monthlyData = getMonthlySpending(expenses, referenceDate)

  return {
    totalExpenses,
    transactionCount: expenses.length,
    monthTotal,
    categoryTotals,
    highestCategory: getHighestCategory(categoryTotals),
    monthlyData,
    sixMonthTotal: monthlyData.reduce((sum, month) => sum + month.total, 0),
    highestMonth: getHighestMonth(monthlyData),
  }
}

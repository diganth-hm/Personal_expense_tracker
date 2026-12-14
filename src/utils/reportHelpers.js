import { CATEGORIES, isValidDateString } from './expenseHelpers.js'

function pad(value) {
  return String(value).padStart(2, '0')
}

// Missing, negative and non-finite amounts do not contribute to reports.
export function toAmount(value) {
  const amount = Number(value)
  return Number.isFinite(amount) && amount > 0 ? amount : 0
}

// Legacy or unknown categories are reported under Other.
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

export function getExpenseMonthKey(dateString) {
  return isValidDateString(dateString) ? dateString.trim().slice(0, 7) : ''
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

// Round shares to one decimal place so they always add up to exactly 100.0.
export function getCategoryPercentages(totals = [], totalAmount = null) {
  const total = totalAmount === null
    ? totals.reduce((sum, entry) => sum + entry.value, 0)
    : totalAmount

  if (total <= 0 || totals.length === 0) {
    return totals.map((entry) => ({ ...entry, percentage: 0 }))
  }

  const scaled = totals.map((entry) => ({
    entry,
    exact: (entry.value / total) * 1000,
  }))
  const rounded = scaled.map((item) => Math.floor(item.exact))
  let remaining = 1000 - rounded.reduce((sum, value) => sum + value, 0)

  const byRemainder = [...scaled].sort((a, b) => {
    const aRemainder = a.exact - Math.floor(a.exact)
    const bRemainder = b.exact - Math.floor(b.exact)
    return bRemainder - aRemainder || b.entry.value - a.entry.value ||
      a.entry.name.localeCompare(b.entry.name)
  })

  for (const item of byRemainder) {
    if (remaining <= 0) break
    rounded[scaled.indexOf(item)] += 1
    remaining -= 1
  }

  return scaled.map((item, index) => ({
    ...item.entry,
    percentage: rounded[index] / 10,
  }))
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

  const withSpending = [...totals.values()]
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))

  return getCategoryPercentages(withSpending)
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

  // All six months are returned, even when a month has no expenses.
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
  const categoryTotals = getCategoryTotals(expenses)
  const monthlyData = getMonthlySpending(expenses, referenceDate)
  const currentMonthKey = getMonthKeyFromDate(referenceDate)

  return {
    totalExpenses: categoryTotals.reduce((sum, entry) => sum + entry.value, 0),
    transactionCount: expenses.length,
    monthTotal: expenses
      .filter((expense) => getExpenseMonthKey(expense?.date) === currentMonthKey)
      .reduce((sum, expense) => sum + toAmount(expense?.amount), 0),
    categoryTotals,
    highestCategory: getHighestCategory(categoryTotals),
    monthlyData,
    sixMonthTotal: monthlyData.reduce((sum, month) => sum + month.total, 0),
    highestMonth: getHighestMonth(monthlyData),
  }
}

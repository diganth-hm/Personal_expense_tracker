import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  getCategoryTotals,
  getExpenseMonthKey,
  getHighestCategory,
  getHighestMonth,
  getLastSixMonths,
  getMonthKeyFromDate,
  getMonthlySpending,
  getReportSummary,
  normalizeCategory,
  toAmount,
} from './reportHelpers.js'

function makeExpense(overrides = {}) {
  return {
    id: 'expense-1',
    title: 'Lunch',
    amount: 120,
    category: 'Food',
    date: '2026-07-10',
    notes: '',
    ...overrides,
  }
}

// Local date so the tests are independent of the machine's timezone.
const JULY_2026 = new Date(2026, 6, 15)

test('toAmount accepts positive finite numbers and rejects invalid values', () => {
  assert.equal(toAmount(120), 120)
  assert.equal(toAmount('120.5'), 120.5)
  assert.equal(toAmount(0), 0)
  assert.equal(toAmount(-50), 0)
  assert.equal(toAmount('abc'), 0)
  assert.equal(toAmount(Infinity), 0)
  assert.equal(toAmount(null), 0)
  assert.equal(toAmount(undefined), 0)
})

test('normalizeCategory is case-insensitive and falls back to Other', () => {
  assert.equal(normalizeCategory('Food'), 'Food')
  assert.equal(normalizeCategory('food'), 'Food')
  assert.equal(normalizeCategory('  TRAVEL '), 'Travel')
  assert.equal(normalizeCategory('Groceries'), 'Other')
  assert.equal(normalizeCategory(''), 'Other')
  assert.equal(normalizeCategory(null), 'Other')
})

test('getMonthKeyFromDate uses local date parts', () => {
  assert.equal(getMonthKeyFromDate(JULY_2026), '2026-07')
  assert.equal(getMonthKeyFromDate(new Date(2025, 0, 1)), '2025-01')
  assert.equal(getMonthKeyFromDate(new Date('invalid')), '')
  assert.equal(getMonthKeyFromDate('2026-07-15'), '')
})

test('getExpenseMonthKey only accepts real YYYY-MM-DD dates', () => {
  assert.equal(getExpenseMonthKey('2026-07-10'), '2026-07')
  assert.equal(getExpenseMonthKey('2024-02-29'), '2024-02')
  assert.equal(getExpenseMonthKey('2023-02-29'), '')
  assert.equal(getExpenseMonthKey('2026-02-30'), '')
  assert.equal(getExpenseMonthKey('2026-13-01'), '')
  assert.equal(getExpenseMonthKey('15-07-2026'), '')
  assert.equal(getExpenseMonthKey(''), '')
  assert.equal(getExpenseMonthKey(null), '')
})

test('getLastSixMonths returns the six months ending on the reference month', () => {
  const months = getLastSixMonths(JULY_2026)

  assert.deepEqual(
    months.map((month) => month.key),
    ['2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07'],
  )
  assert.equal(months.at(-1).label, 'Jul 26')
  assert.equal(months.at(-1).fullLabel, 'July 2026')
})

test('getLastSixMonths handles a year boundary', () => {
  const months = getLastSixMonths(new Date(2026, 0, 10))

  assert.deepEqual(
    months.map((month) => month.key),
    ['2025-08', '2025-09', '2025-10', '2025-11', '2025-12', '2026-01'],
  )
})

test('getCategoryTotals sums, sorts and counts categories', () => {
  const totals = getCategoryTotals([
    makeExpense({ id: '1', category: 'Food', amount: 100 }),
    makeExpense({ id: '2', category: 'Food', amount: 50.5 }),
    makeExpense({ id: '3', category: 'Travel', amount: 200 }),
    makeExpense({ id: '4', category: 'Bills', amount: 80 }),
  ])

  assert.deepEqual(totals, [
    { name: 'Travel', value: 200, count: 1 },
    { name: 'Food', value: 150.5, count: 2 },
    { name: 'Bills', value: 80, count: 1 },
  ])
})

test('getCategoryTotals normalizes legacy and unknown categories', () => {
  const totals = getCategoryTotals([
    makeExpense({ id: '1', category: 'Food', amount: 100 }),
    makeExpense({ id: '2', category: 'food', amount: 50 }),
    makeExpense({ id: '3', category: 'Groceries', amount: 30 }),
    makeExpense({ id: '4', category: 'Other', amount: 20 }),
    makeExpense({ id: '5', category: 'unknown-thing', amount: 10 }),
  ])

  assert.deepEqual(totals, [
    { name: 'Food', value: 150, count: 2 },
    { name: 'Other', value: 60, count: 3 },
  ])
})

test('category totals always reconcile with the overall total', () => {
  const expenses = [
    makeExpense({ id: '1', category: 'Food', amount: 99.99 }),
    makeExpense({ id: '2', category: 'travel', amount: 250 }),
    makeExpense({ id: '3', category: 'Groceries', amount: 40 }),
    makeExpense({ id: '4', category: 'Education', amount: 12.5 }),
  ]

  const totals = getCategoryTotals(expenses)
  const categorySum = totals.reduce((sum, category) => sum + category.value, 0)
  const overall = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  assert.equal(categorySum, overall)
})

test('getCategoryTotals ignores expenses with no valid amount', () => {
  const totals = getCategoryTotals([
    makeExpense({ id: '1', category: 'Food', amount: 'abc' }),
    makeExpense({ id: '2', category: 'Travel', amount: 0 }),
    makeExpense({ id: '3', category: 'Bills', amount: 75 }),
  ])

  assert.deepEqual(totals, [{ name: 'Bills', value: 75, count: 1 }])
})

test('getHighestCategory returns the largest category', () => {
  const totals = getCategoryTotals([
    makeExpense({ id: '1', category: 'Food', amount: 100 }),
    makeExpense({ id: '2', category: 'Travel', amount: 300 }),
  ])

  assert.equal(getHighestCategory(totals).name, 'Travel')
})

test('getHighestCategory breaks ties alphabetically', () => {
  const totals = getCategoryTotals([
    makeExpense({ id: '1', category: 'Travel', amount: 100 }),
    makeExpense({ id: '2', category: 'Food', amount: 100 }),
  ])

  assert.equal(getHighestCategory(totals).name, 'Food')
})

test('getHighestCategory returns null when there is no data', () => {
  assert.equal(getHighestCategory([]), null)
})

test('getMonthlySpending always returns six months, including zero months', () => {
  const monthly = getMonthlySpending(
    [makeExpense({ id: '1', category: 'Food', amount: 120, date: '2026-07-10' })],
    JULY_2026,
  )

  assert.equal(monthly.length, 6)
  assert.deepEqual(
    monthly.map((month) => month.key),
    ['2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07'],
  )
  assert.deepEqual(
    monthly.map((month) => month.total),
    [0, 0, 0, 0, 0, 120],
  )
  assert.deepEqual(
    monthly.map((month) => month.count),
    [0, 0, 0, 0, 0, 1],
  )
  assert.equal(monthly.at(-1).fullLabel, 'July 2026')
})

test('getMonthlySpending groups multiple expenses per month', () => {
  const monthly = getMonthlySpending(
    [
      makeExpense({ id: '1', amount: 100, date: '2026-06-01' }),
      makeExpense({ id: '2', amount: 50.5, date: '2026-06-30' }),
      makeExpense({ id: '3', amount: 20, date: '2026-07-15' }),
    ],
    JULY_2026,
  )

  const june = monthly.find((month) => month.key === '2026-06')
  const july = monthly.find((month) => month.key === '2026-07')

  assert.deepEqual(june, {
    key: '2026-06',
    month: 'Jun 26',
    fullLabel: 'June 2026',
    total: 150.5,
    count: 2,
  })
  assert.equal(july.total, 20)
  assert.equal(july.count, 1)
})

test('getMonthlySpending excludes older months but keeps them in totals elsewhere', () => {
  const expenses = [
    makeExpense({ id: 'outside', amount: 500, date: '2026-01-15' }),
    makeExpense({ id: 'inside', amount: 100, date: '2026-02-01' }),
  ]

  const monthly = getMonthlySpending(expenses, JULY_2026)
  assert.equal(monthly.reduce((sum, month) => sum + month.total, 0), 100)

  const summary = getReportSummary(expenses, JULY_2026)
  assert.equal(summary.totalExpenses, 600)
  assert.equal(summary.sixMonthTotal, 100)
})

test('getMonthlySpending ignores malformed dates', () => {
  const monthly = getMonthlySpending(
    [
      makeExpense({ id: 'valid', amount: 100, date: '2026-05-15' }),
      makeExpense({ id: 'bad-day', amount: 50, date: '2026-05-32' }),
      makeExpense({ id: 'bad-format', amount: 25, date: '15-05-2026' }),
    ],
    JULY_2026,
  )

  const may = monthly.find((month) => month.key === '2026-05')
  assert.equal(may.total, 100)
  assert.equal(may.count, 1)
})

test('getHighestMonth returns null when the window has no spending', () => {
  const monthly = getMonthlySpending([], JULY_2026)
  assert.equal(getHighestMonth(monthly), null)
})

test('getHighestMonth picks the largest month', () => {
  const monthly = getMonthlySpending(
    [
      makeExpense({ id: '1', amount: 100, date: '2026-06-10' }),
      makeExpense({ id: '2', amount: 250, date: '2026-07-10' }),
    ],
    JULY_2026,
  )

  assert.equal(getHighestMonth(monthly).key, '2026-07')
})

test('getHighestMonth prefers the most recent month on a tie', () => {
  const monthly = getMonthlySpending(
    [
      makeExpense({ id: '1', amount: 100, date: '2026-06-10' }),
      makeExpense({ id: '2', amount: 100, date: '2026-07-10' }),
    ],
    JULY_2026,
  )

  assert.equal(getHighestMonth(monthly).key, '2026-07')
})

test('getReportSummary handles an empty expense list', () => {
  const summary = getReportSummary([], JULY_2026)

  assert.equal(summary.totalExpenses, 0)
  assert.equal(summary.transactionCount, 0)
  assert.equal(summary.monthTotal, 0)
  assert.deepEqual(summary.categoryTotals, [])
  assert.equal(summary.highestCategory, null)
  assert.equal(summary.monthlyData.length, 6)
  assert.equal(summary.sixMonthTotal, 0)
  assert.equal(summary.highestMonth, null)
})

test('getReportSummary calculates the current month locally and overall totals', () => {
  const summary = getReportSummary(
    [
      makeExpense({ id: '1', amount: 100, date: '2026-07-01' }),
      makeExpense({ id: '2', amount: 200, date: '2026-07-31' }),
      makeExpense({ id: '3', amount: 50, date: '2026-06-30' }),
      makeExpense({ id: '4', amount: 25, date: '2026-01-15' }),
    ],
    JULY_2026,
  )

  assert.equal(summary.totalExpenses, 375)
  assert.equal(summary.transactionCount, 4)
  assert.equal(summary.monthTotal, 300)
  assert.equal(summary.sixMonthTotal, 350)
  assert.equal(summary.highestCategory.name, 'Food')
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  getCategoryPercentages,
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

// Local date so these tests do not depend on the machine's timezone.
const JULY_2026 = new Date(2026, 6, 15)

const DATASETS = [
  [],
  [makeExpense({ id: 'single', amount: 50 })],
  [
    makeExpense({ id: '1', category: 'Food', amount: 500 }),
    makeExpense({ id: '2', category: 'Travel', amount: 300 }),
    makeExpense({ id: '3', category: 'Bills', amount: 200 }),
  ],
  [
    makeExpense({ id: '1', category: 'Food', amount: 1 }),
    makeExpense({ id: '2', category: 'Travel', amount: 1 }),
    makeExpense({ id: '3', category: 'Other', amount: 1 }),
  ],
  [
    makeExpense({ id: '1', category: 'food', amount: 100.05 }),
    makeExpense({ id: '2', category: 'Groceries', amount: 200.1 }),
    makeExpense({ id: '3', category: 'education', amount: 0.25 }),
  ],
]

test('toAmount ignores invalid amounts', () => {
  assert.equal(toAmount(120), 120)
  assert.equal(toAmount('120.5'), 120.5)
  assert.equal(toAmount(0), 0)
  assert.equal(toAmount(-5), 0)
  assert.equal(toAmount('abc'), 0)
  assert.equal(toAmount(Infinity), 0)
  assert.equal(toAmount(null), 0)
})

test('normalizeCategory is case-insensitive and buckets unknown values into Other', () => {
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

test('getExpenseMonthKey uses the shared date validator', () => {
  assert.equal(getExpenseMonthKey('2026-07-10'), '2026-07')
  assert.equal(getExpenseMonthKey('2024-02-29'), '2024-02')
  assert.equal(getExpenseMonthKey('2023-02-29'), '')
  assert.equal(getExpenseMonthKey('2026-02-30'), '')
  assert.equal(getExpenseMonthKey('15-07-2026'), '')
  assert.equal(getExpenseMonthKey(null), '')
})

test('getLastSixMonths ends on the reference month', () => {
  const months = getLastSixMonths(JULY_2026)

  assert.deepEqual(
    months.map((month) => month.key),
    ['2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07'],
  )
  assert.equal(months.at(-1).label, 'Jul 26')
  assert.equal(months.at(-1).fullLabel, 'July 2026')
})

test('getLastSixMonths handles a year boundary', () => {
  assert.deepEqual(
    getLastSixMonths(new Date(2026, 0, 10)).map((month) => month.key),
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

  assert.deepEqual(
    totals.map(({ name, value, count }) => ({ name, value, count })),
    [
      { name: 'Travel', value: 200, count: 1 },
      { name: 'Food', value: 150.5, count: 2 },
      { name: 'Bills', value: 80, count: 1 },
    ],
  )
})

test('getCategoryTotals merges legacy and unknown categories', () => {
  const totals = getCategoryTotals([
    makeExpense({ id: '1', category: 'Food', amount: 100 }),
    makeExpense({ id: '2', category: 'food', amount: 50 }),
    makeExpense({ id: '3', category: 'Groceries', amount: 30 }),
    makeExpense({ id: '4', category: 'Other', amount: 20 }),
    makeExpense({ id: '5', category: 'unknown', amount: 10 }),
  ])

  assert.deepEqual(
    totals.map(({ name, value, count }) => ({ name, value, count })),
    [
      { name: 'Food', value: 150, count: 2 },
      { name: 'Other', value: 60, count: 3 },
    ],
  )
})

test('getCategoryTotals ignores records without a usable amount', () => {
  const totals = getCategoryTotals([
    makeExpense({ id: '1', category: 'Food', amount: 'abc' }),
    makeExpense({ id: '2', category: 'Travel', amount: 0 }),
    makeExpense({ id: '3', category: 'Bills', amount: 75 }),
  ])

  assert.equal(totals.length, 1)
  assert.equal(totals[0].name, 'Bills')
  assert.equal(totals[0].value, 75)
})

test('category totals reconcile with the overall total for varied datasets', () => {
  for (const expenses of DATASETS) {
    const total = expenses.reduce((sum, expense) => sum + toAmount(expense.amount), 0)
    const categorySum = getCategoryTotals(expenses).reduce((sum, entry) => sum + entry.value, 0)
    assert.equal(categorySum, total)
  }
})

test('percentages are accurate and add up to 100 for varied datasets', () => {
  for (const expenses of DATASETS) {
    const totals = getCategoryTotals(expenses)
    if (totals.length === 0) {
      assert.deepEqual(totals, [])
      continue
    }

    const sum = totals.reduce((total, entry) => total + entry.percentage, 0)
    assert.equal(Number(sum.toFixed(1)), 100)

    const overall = totals.reduce((total, entry) => total + entry.value, 0)
    for (const entry of totals) {
      const exact = (entry.value / overall) * 100
      assert.ok(Math.abs(entry.percentage - exact) <= 0.1)
    }
  }
})

test('getCategoryPercentages distributes rounding remainder fairly', () => {
  const totals = [
    { name: 'Food', value: 1, count: 1 },
    { name: 'Travel', value: 1, count: 1 },
    { name: 'Other', value: 1, count: 1 },
  ]

  const result = getCategoryPercentages(totals)
  assert.deepEqual(result.map((entry) => entry.percentage), [33.4, 33.3, 33.3])
  assert.equal(Number(result.reduce((sum, entry) => sum + entry.percentage, 0).toFixed(1)), 100)
})

test('getCategoryPercentages handles empty and zero-total data', () => {
  assert.deepEqual(getCategoryPercentages([]), [])
  assert.deepEqual(
    getCategoryPercentages([{ name: 'Food', value: 0, count: 1 }]),
    [{ name: 'Food', value: 0, count: 1, percentage: 0 }],
  )
})

test('getHighestCategory picks the largest category', () => {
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

test('getHighestCategory returns null with no data', () => {
  assert.equal(getHighestCategory([]), null)
})

test('getMonthlySpending always returns six months, including zero months', () => {
  const monthly = getMonthlySpending(
    [makeExpense({ id: '1', amount: 120, date: '2026-07-10' })],
    JULY_2026,
  )

  assert.equal(monthly.length, 6)
  assert.deepEqual(
    monthly.map((month) => month.total),
    [0, 0, 0, 0, 0, 120],
  )
  assert.deepEqual(
    monthly.map((month) => month.count),
    [0, 0, 0, 0, 0, 1],
  )
})

test('getMonthlySpending groups several expenses per month', () => {
  const monthly = getMonthlySpending(
    [
      makeExpense({ id: '1', amount: 100, date: '2026-06-01' }),
      makeExpense({ id: '2', amount: 50.5, date: '2026-06-30' }),
      makeExpense({ id: '3', amount: 20, date: '2026-07-15' }),
    ],
    JULY_2026,
  )

  assert.deepEqual(monthly.find((month) => month.key === '2026-06'), {
    key: '2026-06',
    month: 'Jun 26',
    fullLabel: 'June 2026',
    total: 150.5,
    count: 2,
  })
})

test('getMonthlySpending excludes older and invalid dates', () => {
  const monthly = getMonthlySpending(
    [
      makeExpense({ id: 'old', amount: 500, date: '2026-01-15' }),
      makeExpense({ id: 'edge', amount: 100, date: '2026-02-01' }),
      makeExpense({ id: 'bad', amount: 50, date: '2026-02-30' }),
      makeExpense({ id: 'missing', amount: 25, date: '' }),
    ],
    JULY_2026,
  )

  assert.equal(monthly.reduce((sum, month) => sum + month.total, 0), 100)
  assert.equal(monthly.find((month) => month.key === '2026-02').total, 100)
})

test('getHighestMonth returns null when the whole window is empty', () => {
  assert.equal(getHighestMonth(getMonthlySpending([], JULY_2026)), null)
})

test('getHighestMonth picks the largest month and prefers recent on a tie', () => {
  const monthly = getMonthlySpending(
    [
      makeExpense({ id: '1', amount: 100, date: '2026-06-10' }),
      makeExpense({ id: '2', amount: 100, date: '2026-07-10' }),
    ],
    JULY_2026,
  )
  assert.equal(getHighestMonth(monthly).key, '2026-07')

  const higherJune = getMonthlySpending(
    [
      makeExpense({ id: '1', amount: 200, date: '2026-06-10' }),
      makeExpense({ id: '2', amount: 100, date: '2026-07-10' }),
    ],
    JULY_2026,
  )
  assert.equal(getHighestMonth(higherJune).key, '2026-06')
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

test('getReportSummary calculates the current month locally and reconciles totals', () => {
  const summary = getReportSummary(
    [
      makeExpense({ id: '1', category: 'Food', amount: 100, date: '2026-07-01' }),
      makeExpense({ id: '2', category: 'food', amount: 200, date: '2026-07-31' }),
      makeExpense({ id: '3', category: 'Groceries', amount: 50, date: '2026-06-30' }),
      makeExpense({ id: '4', category: 'Travel', amount: 25, date: '2026-01-15' }),
    ],
    JULY_2026,
  )

  assert.equal(summary.totalExpenses, 375)
  assert.equal(summary.transactionCount, 4)
  assert.equal(summary.monthTotal, 300)
  assert.equal(summary.sixMonthTotal, 350)
  assert.equal(summary.highestCategory.name, 'Food')
  assert.equal(summary.categoryTotals.reduce((sum, c) => sum + c.percentage, 0).toFixed(1), '100.0')
})

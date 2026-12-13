import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  filterTransactions,
  getCategoryOptions,
  isInvalidDateRange,
} from './transactionHelpers.js'
import { CATEGORIES } from './expenseHelpers.js'

function makeExpense(overrides = {}) {
  return {
    id: 'expense-1',
    title: 'Lunch',
    amount: 120,
    category: 'Food',
    date: '2026-12-10',
    notes: '',
    ...overrides,
  }
}

const expenses = [
  makeExpense({ id: '1', title: 'Lunch', category: 'Food', date: '2026-12-10' }),
  makeExpense({ id: '2', title: 'Train ticket', category: 'Travel', date: '2026-12-12' }),
  makeExpense({ id: '3', title: 'Notebook', category: 'Education', date: '2026-11-30' }),
  makeExpense({ id: '4', title: 'Team lunch', category: 'Food', date: '2026-12-01' }),
]

test('search matches title partially and case-insensitively', () => {
  const result = filterTransactions(expenses, { searchText: 'LUNCH' })
  assert.deepEqual(result.map((expense) => expense.id), ['1', '4'])
})

test('search trims whitespace and treats an empty query as no filter', () => {
  assert.equal(filterTransactions(expenses, { searchText: '   ' }).length, expenses.length)
  assert.equal(filterTransactions(expenses, { searchText: '' }).length, expenses.length)
})

test('category filter matches only the selected category', () => {
  const result = filterTransactions(expenses, { category: 'Food' })
  assert.deepEqual(result.map((expense) => expense.id), ['1', '4'])
})

test('category filter is case-insensitive and supports legacy values', () => {
  const legacy = [makeExpense({ id: 'legacy', category: 'food' })]
  assert.deepEqual(
    filterTransactions(legacy, { category: 'Food' }).map((expense) => expense.id),
    ['legacy'],
  )
})

test('All category keeps every record', () => {
  assert.equal(filterTransactions(expenses, { category: 'All' }).length, expenses.length)
})

test('start date filters inclusively', () => {
  const result = filterTransactions(expenses, { startDate: '2026-12-01' })
  assert.deepEqual(result.map((expense) => expense.id), ['2', '1', '4'])
})

test('end date filters inclusively', () => {
  const result = filterTransactions(expenses, { endDate: '2026-12-01' })
  assert.deepEqual(result.map((expense) => expense.id), ['4', '3'])
})

test('a single day can be filtered by using the same start and end date', () => {
  const result = filterTransactions(expenses, { startDate: '2026-12-10', endDate: '2026-12-10' })
  assert.deepEqual(result.map((expense) => expense.id), ['1'])
})

test('date range includes both boundary dates', () => {
  const result = filterTransactions(expenses, { startDate: '2026-12-01', endDate: '2026-12-10' })
  assert.deepEqual(result.map((expense) => expense.id), ['1', '4'])
})

test('an invalid date range yields no results', () => {
  assert.equal(isInvalidDateRange('2026-12-12', '2026-12-01'), true)
  assert.deepEqual(
    filterTransactions(expenses, { startDate: '2026-12-12', endDate: '2026-12-01' }),
    [],
  )
})

test('date filters exclude records with malformed dates', () => {
  const mixed = [
    makeExpense({ id: 'valid', date: '2026-12-10' }),
    makeExpense({ id: 'missing', date: '' }),
    makeExpense({ id: 'malformed', date: '10-12-2026' }),
  ]

  const result = filterTransactions(mixed, { startDate: '2026-12-01' })
  assert.deepEqual(result.map((expense) => expense.id), ['valid'])
})

test('records with malformed dates are kept when no date filter is active', () => {
  const mixed = [
    makeExpense({ id: 'valid', date: '2026-12-10' }),
    makeExpense({ id: 'malformed', date: '10-12-2026' }),
  ]

  assert.equal(filterTransactions(mixed, {}).length, 2)
})

test('search, category and date filters combine', () => {
  const result = filterTransactions(expenses, {
    searchText: 'lunch',
    category: 'Food',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
  })

  assert.deepEqual(result.map((expense) => expense.id), ['1', '4'])
})

test('results are sorted newest first', () => {
  const result = filterTransactions(expenses, {})
  assert.deepEqual(result.map((expense) => expense.id), ['2', '1', '4', '3'])
})

test('category options include known and unknown stored categories without duplicates', () => {
  const options = getCategoryOptions([
    ...expenses,
    makeExpense({ id: 'extra', category: 'Groceries' }),
    makeExpense({ id: 'duplicate', category: 'groceries' }),
    makeExpense({ id: 'legacy', category: 'food' }),
  ])

  assert.deepEqual(options.slice(0, CATEGORIES.length), CATEGORIES)
  assert.deepEqual(options.slice(CATEGORIES.length), ['Groceries'])
})

import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'

class MemoryStorage {
  constructor() {
    this.store = new Map()
  }

  getItem(key) {
    return this.store.has(key) ? this.store.get(key) : null
  }

  setItem(key, value) {
    this.store.set(key, String(value))
  }

  removeItem(key) {
    this.store.delete(key)
  }

  clear() {
    this.store.clear()
  }
}

Object.defineProperty(globalThis, 'localStorage', {
  value: new MemoryStorage(),
  configurable: true,
  writable: true,
})

const { getExpenses, saveExpenses, addExpense, updateExpense, deleteExpense } = await import('./storage.js')

const STORAGE_KEY = 'spendwise_expenses'

function validExpense(overrides = {}) {
  return {
    id: 'expense-1',
    title: 'Lunch',
    amount: 120,
    category: 'Food',
    date: '2026-12-11',
    notes: '',
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.clear()
})

test('getExpenses returns an empty array when nothing is stored', () => {
  assert.deepEqual(getExpenses(), [])
})

test('getExpenses safely falls back on invalid JSON', () => {
  localStorage.setItem(STORAGE_KEY, '{not valid json')
  assert.deepEqual(getExpenses(), [])
})

test('getExpenses returns an empty array for non-array data', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: 'x' }))
  assert.deepEqual(getExpenses(), [])
})

test('getExpenses filters out malformed records', () => {
  const valid = validExpense()
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([
      valid,
      { ...valid, id: 'missing-title', title: undefined },
      { ...valid, id: 'string-amount', amount: '120' },
      null,
    ]),
  )

  assert.deepEqual(getExpenses(), [valid])
})

test('addExpense appends and persists a record', () => {
  const first = validExpense()
  const second = validExpense({ id: 'expense-2', title: 'Taxi' })

  addExpense(first)
  addExpense(second)

  assert.deepEqual(getExpenses(), [first, second])
})

test('updateExpense updates only the matching record', () => {
  const first = validExpense()
  const second = validExpense({ id: 'expense-2', title: 'Taxi' })
  saveExpenses([first, second])

  updateExpense('expense-2', { title: 'Train', amount: 45 })

  assert.deepEqual(getExpenses(), [first, { ...second, title: 'Train', amount: 45 }])
})

test('deleteExpense removes only the matching record', () => {
  const first = validExpense()
  const second = validExpense({ id: 'expense-2', title: 'Taxi' })
  saveExpenses([first, second])

  deleteExpense('expense-1')

  assert.deepEqual(getExpenses(), [second])
})

test('saveExpenses writes an empty array when given a non-array value', () => {
  saveExpenses('not-an-array')
  assert.deepEqual(getExpenses(), [])
})

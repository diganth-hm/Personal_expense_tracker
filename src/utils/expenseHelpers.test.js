import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CATEGORIES,
  MAX_AMOUNT,
  MAX_NOTES_LENGTH,
  MAX_TITLE_LENGTH,
  isValidDateString,
  validateExpenseInput,
} from './expenseHelpers.js'

function validInput(overrides = {}) {
  return {
    title: 'Lunch',
    amount: '120.50',
    category: 'Food',
    date: '2026-12-11',
    notes: 'Team lunch',
    ...overrides,
  }
}

function fieldError(overrides, field) {
  return validateExpenseInput(validInput(overrides))[field]
}

test('accepts a valid expense', () => {
  assert.deepEqual(validateExpenseInput(validInput()), {})
})

test('title is required and trimmed', () => {
  assert.equal(fieldError({ title: '   ' }, 'title'), 'Title is required.')
  assert.deepEqual(validateExpenseInput(validInput({ title: '  Coffee  ' })), {})
})

test('title has a maximum length', () => {
  assert.deepEqual(validateExpenseInput(validInput({ title: 'a'.repeat(MAX_TITLE_LENGTH) })), {})
  assert.equal(
    fieldError({ title: 'a'.repeat(MAX_TITLE_LENGTH + 1) }, 'title'),
    `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
  )
})

test('amount is required', () => {
  for (const amount of ['', '   ', null, undefined]) {
    assert.equal(fieldError({ amount }, 'amount'), 'Amount is required.')
  }
})

test('amount must be a valid finite number', () => {
  for (const amount of ['abc', 'NaN', Infinity]) {
    assert.equal(fieldError({ amount }, 'amount'), 'Enter a valid amount.')
  }
})

test('amount must be greater than zero', () => {
  for (const amount of ['0', '0.00', '-5', '-0.01']) {
    assert.equal(fieldError({ amount }, 'amount'), 'Amount must be greater than zero.')
  }
})

test('amount allows at most two decimal places', () => {
  assert.deepEqual(validateExpenseInput(validInput({ amount: '12.5' })), {})
  assert.deepEqual(validateExpenseInput(validInput({ amount: '.5' })), {})
  assert.equal(
    fieldError({ amount: '12.345' }, 'amount'),
    'Enter a valid amount with up to 2 decimal places.',
  )
  assert.equal(
    fieldError({ amount: '1e3' }, 'amount'),
    'Enter a valid amount with up to 2 decimal places.',
  )
})

test('amount has a sanity upper limit', () => {
  assert.deepEqual(validateExpenseInput(validInput({ amount: String(MAX_AMOUNT) })), {})
  assert.equal(fieldError({ amount: String(MAX_AMOUNT + 0.01) }, 'amount'), 'Amount is too large.')
})

test('category must be one of the shared categories', () => {
  assert.equal(fieldError({ category: '' }, 'category'), 'Category is required.')
  assert.equal(fieldError({ category: 'Groceries' }, 'category'), 'Select a valid category.')

  for (const category of CATEGORIES) {
    assert.deepEqual(validateExpenseInput(validInput({ category })), {})
  }
})

test('date is required and must be a real calendar date', () => {
  assert.equal(fieldError({ date: '' }, 'date'), 'Date is required.')

  for (const date of ['2026-02-30', '2023-02-29', '11/12/2026', '2026-1-05']) {
    assert.equal(fieldError({ date }, 'date'), 'Enter a valid date.')
  }

  assert.deepEqual(validateExpenseInput(validInput({ date: '2024-02-29' })), {})
})

test('isValidDateString validates date format and calendar correctness', () => {
  assert.equal(isValidDateString('2026-12-11'), true)
  assert.equal(isValidDateString('2026-13-01'), false)
  assert.equal(isValidDateString('2026-00-10'), false)
  assert.equal(isValidDateString('not-a-date'), false)
  assert.equal(isValidDateString(null), false)
})

test('notes are optional but limited in length', () => {
  assert.deepEqual(validateExpenseInput(validInput({ notes: '' })), {})
  assert.deepEqual(validateExpenseInput(validInput({ notes: undefined })), {})
  assert.deepEqual(validateExpenseInput(validInput({ notes: 'x'.repeat(MAX_NOTES_LENGTH) })), {})
  assert.equal(
    fieldError({ notes: 'x'.repeat(MAX_NOTES_LENGTH + 1) }, 'notes'),
    `Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`,
  )
})

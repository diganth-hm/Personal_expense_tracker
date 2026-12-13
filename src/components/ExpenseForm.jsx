import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, validateExpenseInput } from '../utils/expenseHelpers'
import { X } from 'lucide-react'

const FIELD_ORDER = ['title', 'amount', 'category', 'date', 'notes']

export default function ExpenseForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save Expense' }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})

  const titleRef = useRef(null)
  const amountRef = useRef(null)
  const categoryRef = useRef(null)
  const dateRef = useRef(null)
  const notesRef = useRef(null)

  const isEditing = Boolean(initialValues)

  useEffect(() => {
    if (initialValues) {
      setTitle(initialValues.title || '')
      setAmount(initialValues.amount != null ? String(initialValues.amount) : '')
      setCategory(CATEGORIES.includes(initialValues.category) ? initialValues.category : 'Other')
      setDate(initialValues.date || '')
      setNotes(initialValues.notes || '')
    } else {
      setTitle('')
      setAmount('')
      setCategory(CATEGORIES[0])
      setDate('')
      setNotes('')
    }
    setErrors({})
  }, [initialValues])

  function clearError(field) {
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  function updateField(field, value, setter) {
    setter(value)
    clearError(field)
  }

  function getFieldRef(field) {
    if (field === 'title') return titleRef
    if (field === 'amount') return amountRef
    if (field === 'category') return categoryRef
    if (field === 'date') return dateRef
    return notesRef
  }

  function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateExpenseInput({ title, amount, category, date, notes })

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      const firstInvalidField = FIELD_ORDER.find((field) => validationErrors[field])
      getFieldRef(firstInvalidField)?.current?.focus()
      return
    }

    onSubmit({
      title: title.trim(),
      amount: Number(String(amount).trim()),
      category,
      date,
      notes: notes.trim(),
    })
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <div className="expense-form-header">
        <h3 className="expense-form-title">{isEditing ? 'Edit Expense' : 'Add Expense'}</h3>
        <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close form">
          <X size={18} />
        </button>
      </div>

      {hasErrors && (
        <p className="form-error-summary" role="alert">
          Please fix the highlighted fields below.
        </p>
      )}

      <div className="form-field">
        <label htmlFor="expense-title">Title</label>
        <input
          id="expense-title"
          ref={titleRef}
          type="text"
          value={title}
          onChange={(e) => updateField('title', e.target.value, setTitle)}
          placeholder="e.g. Lunch"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'expense-title-error' : undefined}
        />
        {errors.title && (
          <p id="expense-title-error" className="field-error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="expense-amount">Amount (₹)</label>
        <input
          id="expense-amount"
          ref={amountRef}
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          value={amount}
          onChange={(e) => updateField('amount', e.target.value, setAmount)}
          placeholder="e.g. 120"
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
        />
        {errors.amount && (
          <p id="expense-amount-error" className="field-error" role="alert">
            {errors.amount}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="expense-category">Category</label>
        <select
          id="expense-category"
          ref={categoryRef}
          value={category}
          onChange={(e) => updateField('category', e.target.value, setCategory)}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={errors.category ? 'expense-category-error' : undefined}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.category && (
          <p id="expense-category-error" className="field-error" role="alert">
            {errors.category}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="expense-date">Date</label>
        <input
          id="expense-date"
          ref={dateRef}
          type="date"
          value={date}
          onChange={(e) => updateField('date', e.target.value, setDate)}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={errors.date ? 'expense-date-error' : undefined}
        />
        {errors.date && (
          <p id="expense-date-error" className="field-error" role="alert">
            {errors.date}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="expense-notes">Notes (optional)</label>
        <textarea
          id="expense-notes"
          ref={notesRef}
          value={notes}
          onChange={(e) => updateField('notes', e.target.value, setNotes)}
          rows={3}
          placeholder="Optional note"
          aria-invalid={Boolean(errors.notes)}
          aria-describedby={errors.notes ? 'expense-notes-error' : undefined}
        />
        {errors.notes && (
          <p id="expense-notes-error" className="field-error" role="alert">
            {errors.notes}
          </p>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

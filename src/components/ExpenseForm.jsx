import { useEffect, useState } from 'react'
import { CATEGORIES, validateExpenseInput } from '../utils/expenseHelpers'
import { X } from 'lucide-react'

export default function ExpenseForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialValues) {
      setTitle(initialValues.title || '')
      setAmount(initialValues.amount != null ? String(initialValues.amount) : '')
      setCategory(initialValues.category || CATEGORIES[0])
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

  function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validateExpenseInput({
      title: title.trim(),
      amount,
      category,
      date,
    })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit({
      title: title.trim(),
      amount: Number(amount),
      category,
      date,
      notes: notes.trim(),
    })
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <div className="expense-form-header">
        <h3 className="expense-form-title">{submitLabel === 'Save' ? 'Add Expense' : 'Edit Expense'}</h3>
        <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close form">
          <X size={18} />
        </button>
      </div>

      <div className="form-field">
        <label htmlFor="expense-title">Title</label>
        <input
          id="expense-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Lunch"
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="expense-amount">Amount (₹)</label>
        <input
          id="expense-amount"
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 120"
        />
        {errors.amount && <p className="field-error">{errors.amount}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="expense-category">Category</label>
        <select id="expense-category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.category && <p className="field-error">{errors.category}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="expense-date">Date</label>
        <input id="expense-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        {errors.date && <p className="field-error">{errors.date}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="expense-notes">Notes (optional)</label>
        <textarea
          id="expense-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Optional note"
        />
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

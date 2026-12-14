import { useMemo, useRef, useState } from 'react'
import { Pencil, Trash2, Search, X, AlertTriangle } from 'lucide-react'
import { formatINR, formatDate } from '../utils/formatters'
import {
  filterTransactions,
  getCategoryOptions,
  hasInvalidDateInput,
  isInvalidDateRange,
} from '../utils/transactionHelpers'

export default function Transactions({ expenses = [], onEdit, onDelete }) {
  const [searchText, setSearchText] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const searchRef = useRef(null)

  const invalidRange = isInvalidDateRange(startDate, endDate)
  const invalidDateInput = hasInvalidDateInput(startDate, endDate)
  const dateError = invalidRange
    ? 'Start date cannot be after end date.'
    : invalidDateInput
      ? 'Enter a valid start or end date.'
      : ''

  const filtered = useMemo(
    () =>
      filterTransactions(expenses, {
        searchText,
        category: categoryFilter,
        startDate,
        endDate,
      }),
    [expenses, searchText, categoryFilter, startDate, endDate],
  )

  const categoryOptions = useMemo(() => getCategoryOptions(expenses), [expenses])

  const hasFilters =
    searchText.trim() !== '' || categoryFilter !== 'All' || startDate !== '' || endDate !== ''
  const hasExpenses = expenses.length > 0

  function clearFilters() {
    setSearchText('')
    setCategoryFilter('All')
    setStartDate('')
    setEndDate('')
    searchRef.current?.focus()
  }

  return (
    <section className="page">
      <div className="panel">
        <h2 className="panel-title">All Transactions</h2>

        <div className="filters-row">
          <div className="filter-field">
            <label htmlFor="tx-search">Search by title</label>
            <div className="input-with-icon">
              <Search size={16} className="input-icon" aria-hidden="true" />
              <input
                id="tx-search"
                ref={searchRef}
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search title..."
                autoComplete="off"
              />
            </div>
          </div>

          <div className="filter-field">
            <label htmlFor="tx-category">Category</label>
            <select
              id="tx-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="tx-start">Start date</label>
            <input
              id="tx-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-invalid={Boolean(dateError)}
              aria-describedby={dateError ? 'tx-date-error' : undefined}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="tx-end">End date</label>
            <input
              id="tx-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-invalid={Boolean(dateError)}
              aria-describedby={dateError ? 'tx-date-error' : undefined}
            />
          </div>

          <div className="filter-actions">
            <button type="button" className="btn-secondary" onClick={clearFilters} disabled={!hasFilters}>
              <X size={16} aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <p className="filter-hint">Leave one date empty for an open-ended range.</p>

        {dateError && (
          <p id="tx-date-error" className="field-error" role="alert">
            {dateError} Adjust the dates or clear the filters.
          </p>
        )}

        {hasExpenses && !dateError && (
          <p className="results-summary" aria-live="polite">
            Showing {filtered.length} of {expenses.length}{' '}
            {expenses.length === 1 ? 'transaction' : 'transactions'}
          </p>
        )}

        {!hasExpenses ? (
          <p className="muted">No expenses yet. Use “Add Expense” to create one.</p>
        ) : dateError ? (
          <div className="empty-state">
            <AlertTriangle size={28} className="empty-state-icon" aria-hidden="true" />
            <p className="empty-state-title">Invalid date filter</p>
            <p className="empty-state-text">
              {dateError} Fix the dates or clear the filters to see your transactions.
            </p>
            <div className="empty-state-actions">
              <button type="button" className="btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Search size={28} className="empty-state-icon" aria-hidden="true" />
            <p className="empty-state-title">No matching transactions</p>
            <p className="empty-state-text">
              No transactions match your search and filters. Try different values or clear the
              filters.
            </p>
            <div className="empty-state-actions">
              <button type="button" className="btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Notes</th>
                  <th className="right">Amount</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td>{e.title}</td>
                    <td>{e.category}</td>
                    <td>{formatDate(e.date)}</td>
                    <td className="muted">{e.notes ? e.notes : '—'}</td>
                    <td className="right">{formatINR(e.amount)}</td>
                    <td className="right">
                      <div className="row-actions">
                        <button type="button" className="icon-btn" onClick={() => onEdit(e)} aria-label="Edit expense">
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="icon-btn danger" onClick={() => onDelete(e.id)} aria-label="Delete expense">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

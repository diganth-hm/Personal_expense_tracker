import { useMemo, useState } from 'react'
import { Pencil, Trash2, Search, X } from 'lucide-react'
import { formatINR, formatDate } from '../utils/formatters'
import { CATEGORIES } from '../utils/expenseHelpers'

export default function Transactions({ expenses = [], onEdit, onDelete }) {
  const [searchText, setSearchText] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const filtered = useMemo(() => {
    const query = searchText.trim().toLowerCase()
    let list = [...expenses]

    if (query) {
      list = list.filter((e) => String(e.title || '').toLowerCase().includes(query))
    }

    if (categoryFilter !== 'All') {
      list = list.filter((e) => e.category === categoryFilter)
    }

    if (startDate && endDate && startDate > endDate) {
      // Invalid range: show nothing gracefully
      return []
    }

    if (startDate) {
      list = list.filter((e) => typeof e.date === 'string' && e.date >= startDate)
    }

    if (endDate) {
      list = list.filter((e) => typeof e.date === 'string' && e.date <= endDate)
    }

    list.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    return list
  }, [expenses, searchText, categoryFilter, startDate, endDate])

  const hasFilters = searchText.trim() !== '' || categoryFilter !== 'All' || startDate !== '' || endDate !== ''
  const invalidRange = Boolean(startDate && endDate && startDate > endDate)

  function clearFilters() {
    setSearchText('')
    setCategoryFilter('All')
    setStartDate('')
    setEndDate('')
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
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search title..."
              />
            </div>
          </div>

          <div className="filter-field">
            <label htmlFor="tx-category">Category</label>
            <select id="tx-category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="tx-start">Start date</label>
            <input id="tx-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>

          <div className="filter-field">
            <label htmlFor="tx-end">End date</label>
            <input id="tx-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>

          <div className="filter-actions">
            <button type="button" className="btn-secondary" onClick={clearFilters} disabled={!hasFilters}>
              <X size={16} aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {invalidRange && (
          <p className="field-error">Start date cannot be after end date. Showing no results for this range.</p>
        )}

        {expenses.length === 0 ? (
          <p className="muted">No expenses yet. Use “Add Expense” to create one.</p>
        ) : filtered.length === 0 ? (
          <p className="muted">No transactions match your filters.</p>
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

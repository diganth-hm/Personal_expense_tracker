import { Pencil, Trash2 } from 'lucide-react'
import { formatINR, formatDate } from '../utils/formatters'

export default function Transactions({ expenses = [], onEdit, onDelete }) {
  const sorted = [...expenses].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  return (
    <section className="page">
      <div className="panel">
        <h2 className="panel-title">All Transactions</h2>
        {sorted.length === 0 ? (
          <p className="muted">No expenses yet. Use “Add Expense” to create one.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th className="right">Amount</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((e) => (
                  <tr key={e.id}>
                    <td>{e.title}</td>
                    <td>{e.category}</td>
                    <td>{formatDate(e.date)}</td>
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

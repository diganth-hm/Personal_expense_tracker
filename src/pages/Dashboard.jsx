import { getExpenses } from '../utils/storage'
import { formatINR, formatDate } from '../utils/formatters'
import { ReceiptText } from 'lucide-react'

export default function Dashboard() {
  const expenses = getExpenses()
  const total = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)

  const todayStr = new Date().toISOString().slice(0, 10)
  const monthStr = todayStr.slice(0, 7)
  const todayTotal = expenses
    .filter((e) => e.date === todayStr)
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
  const monthTotal = expenses
    .filter((e) => typeof e.date === 'string' && e.date.startsWith(monthStr))
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
  const count = expenses.length

  const recent = [...expenses].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5)

  return (
    <section className="page">
      <div className="cards-grid">
        <div className="card">
          <p className="card-label">Total Expenses</p>
          <p className="card-value">{formatINR(total)}</p>
        </div>
        <div className="card">
          <p className="card-label">This Month</p>
          <p className="card-value">{formatINR(monthTotal)}</p>
        </div>
        <div className="card">
          <p className="card-label">Today</p>
          <p className="card-value">{formatINR(todayTotal)}</p>
        </div>
        <div className="card">
          <p className="card-label">Number of Transactions</p>
          <p className="card-value">{count}</p>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Recent Transactions</h2>
        {recent.length === 0 ? (
          <div className="empty-state">
            <ReceiptText size={32} className="empty-state-icon" aria-hidden="true" />
            <p className="empty-state-title">No expenses yet</p>
            <p className="empty-state-text">Add your first expense from the Transactions page to see it here.</p>
          </div>
        ) : (
          <ul className="simple-list">
            {recent.map((e) => (
              <li key={e.id} className="simple-list-item">
                <span className="item-title">{e.title}</span>
                <span className="muted">{formatDate(e.date)}</span>
                <span className="item-amount">{formatINR(e.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

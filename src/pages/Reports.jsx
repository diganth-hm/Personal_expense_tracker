import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { formatINR } from '../utils/formatters'
import { CATEGORIES } from '../utils/expenseHelpers'
import { TrendingUp, Receipt, Wallet, Tag } from 'lucide-react'

const CATEGORY_COLORS = {
  Food: '#2563EB',
  Travel: '#16A34A',
  Shopping: '#F59E0B',
  Bills: '#DC2626',
  Education: '#7C3AED',
  Health: '#0EA5E9',
  Entertainment: '#DB2777',
  Other: '#64748B',
}

function getLastSixMonths() {
  const months = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
    months.push({ key, label })
  }
  return months
}

export default function Reports({ expenses = [] }) {
  const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
  const count = expenses.length

  const todayStr = new Date().toISOString().slice(0, 10)
  const monthStr = todayStr.slice(0, 7)
  const monthTotal = expenses
    .filter((e) => typeof e.date === 'string' && e.date.startsWith(monthStr))
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)

  const categoryTotals = CATEGORIES.map((cat) => ({
    name: cat,
    value: expenses.filter((e) => e.category === cat).reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
  })).filter((c) => c.value > 0)

  const highestCategory = categoryTotals.length > 0
    ? [...categoryTotals].sort((a, b) => b.value - a.value)[0]
    : null

  const lastSix = getLastSixMonths()
  const monthlyData = lastSix.map((m) => ({
    month: m.label,
    total: expenses
      .filter((e) => typeof e.date === 'string' && e.date.startsWith(m.key))
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
  }))

  if (expenses.length === 0) {
    return (
      <section className="page">
        <div className="panel">
          <h2 className="panel-title">Reports</h2>
          <div className="empty-state">
            <Wallet size={32} className="empty-state-icon" aria-hidden="true" />
            <p className="empty-state-title">No reports yet</p>
            <p className="empty-state-text">Add some expenses to see category and monthly spending charts here.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="cards-grid">
        <div className="card">
          <p className="card-label">Total Expenses</p>
          <p className="card-value">{formatINR(totalExpenses)}</p>
        </div>
        <div className="card">
          <p className="card-label">This Month</p>
          <p className="card-value">{formatINR(monthTotal)}</p>
        </div>
        <div className="card">
          <p className="card-label">Total Transactions</p>
          <p className="card-value">{count}</p>
        </div>
        <div className="card">
          <p className="card-label">Highest Spending Category</p>
          <p className="card-value">{highestCategory ? highestCategory.name : '—'}</p>
          {highestCategory && <p className="muted small-text">{formatINR(highestCategory.value)}</p>}
        </div>
      </div>

      <div className="reports-grid">
        <div className="panel">
          <h2 className="panel-title">Category-wise Spending</h2>
          {categoryTotals.length === 0 ? (
            <p className="muted">No category data to display.</p>
          ) : (
            <>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={categoryTotals}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                    >
                      {categoryTotals.map((entry) => (
                        <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#64748B'} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatINR(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="legend-list">
                {categoryTotals.map((c) => {
                  const pct = totalExpenses > 0 ? ((c.value / totalExpenses) * 100).toFixed(1) : '0.0'
                  return (
                    <li key={c.name} className="legend-item">
                      <span className="legend-dot" style={{ backgroundColor: CATEGORY_COLORS[c.name] || '#64748B' }} />
                      <span className="legend-label">{c.name}</span>
                      <span className="legend-value">{formatINR(c.value)} ({pct}%)</span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>

        <div className="panel">
          <h2 className="panel-title">Monthly Spending (Last 6 Months)</h2>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Bar dataKey="total" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  )
}

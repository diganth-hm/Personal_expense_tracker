import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { formatINR, formatINRCompact } from '../utils/formatters'
import { getReportSummary } from '../utils/reportHelpers'
import { Wallet, Tag } from 'lucide-react'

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

function getCategoryColor(name) {
  return CATEGORY_COLORS[name] || CATEGORY_COLORS.Other
}

export default function Reports({ expenses = [] }) {
  const {
    totalExpenses,
    transactionCount,
    monthTotal,
    categoryTotals,
    highestCategory,
    monthlyData,
    sixMonthTotal,
    highestMonth,
  } = getReportSummary(expenses)

  if (transactionCount === 0) {
    return (
      <section className="page">
        <div className="panel">
          <h2 className="panel-title">Reports</h2>
          <div className="empty-state">
            <Wallet size={32} className="empty-state-icon" aria-hidden="true" />
            <p className="empty-state-title">No reports yet</p>
            <p className="empty-state-text">
              Add some expenses to see category and monthly spending charts here.
            </p>
          </div>
        </div>
      </section>
    )
  }

  const categoryChartLabel = categoryTotals
    .map((category) => `${category.name} ${formatINR(category.value)} (${category.percentage.toFixed(1)}%)`)
    .join(', ')

  const monthlyChartLabel = monthlyData
    .map((month) => `${month.fullLabel} ${formatINR(month.total)}`)
    .join(', ')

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
          <p className="card-value">{transactionCount}</p>
        </div>
        <div className="card">
          <p className="card-label">Highest Spending Category</p>
          <p className="card-value">{highestCategory ? highestCategory.name : '—'}</p>
          {highestCategory && (
            <p className="muted small-text">
              {formatINR(highestCategory.value)} ({highestCategory.percentage.toFixed(1)}%)
            </p>
          )}
        </div>
      </div>

      <div className="reports-grid">
        <div className="panel">
          <h2 className="panel-title">Category-wise Spending</h2>
          {categoryTotals.length === 0 ? (
            <div className="empty-state">
              <Tag size={28} className="empty-state-icon" aria-hidden="true" />
              <p className="empty-state-title">No category data</p>
              <p className="empty-state-text">
                Expenses with a valid amount will appear in this breakdown.
              </p>
            </div>
          ) : (
            <>
              <p className="muted small-text">
                {categoryTotals.length} {categoryTotals.length === 1 ? 'category' : 'categories'} ·{' '}
                {formatINR(totalExpenses)} total
              </p>
              <div
                className="chart-wrap"
                role="img"
                aria-label={`Category-wise spending: ${categoryChartLabel}`}
              >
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
                        <Cell key={entry.name} fill={getCategoryColor(entry.name)} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name, item) => {
                        const percent = item?.payload?.percentage ?? 0
                        return [`${formatINR(value)} (${Number(percent).toFixed(1)}%)`, name]
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="legend-list">
                {categoryTotals.map((category) => (
                  <li key={category.name} className="legend-item">
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: getCategoryColor(category.name) }}
                    />
                    <span className="legend-label">{category.name}</span>
                    <span className="legend-value">
                      {formatINR(category.value)} ({category.percentage.toFixed(1)}%)
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="panel">
          <h2 className="panel-title">Monthly Spending (Last 6 Months)</h2>
          <p className="muted small-text">
            Last six months: {formatINR(sixMonthTotal)}
            {highestMonth
              ? ` · Highest: ${highestMonth.fullLabel} (${formatINR(highestMonth.total)})`
              : ''}
          </p>
          <div
            className="chart-wrap"
            role="img"
            aria-label={`Monthly spending for the last six months: ${monthlyChartLabel}`}
          >
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={formatINRCompact} />
                <Tooltip
                  formatter={(value, name, item) => {
                    const count = item?.payload?.count ?? 0
                    const label = count === 1 ? 'transaction' : 'transactions'
                    return [`${formatINR(value)} · ${count} ${label}`, name]
                  }}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullLabel || label}
                />
                <Bar dataKey="total" name="Spent" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {sixMonthTotal === 0 && (
            <p className="muted small-text">No spending recorded in the last six months.</p>
          )}
        </div>
      </div>
    </section>
  )
}

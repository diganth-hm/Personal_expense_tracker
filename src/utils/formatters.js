export function formatINR(amount) {
  const value = Number(amount)
  if (Number.isNaN(value)) return '₹0'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value)
}

// Compact currency for chart axes: ₹1250 becomes ₹1.3K.
export function formatINRCompact(amount) {
  const value = Number(amount)
  if (!Number.isFinite(value) || value === 0) return '₹0'
  const compact = new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
  return `₹${compact}`
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })
}

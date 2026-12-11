const STORAGE_KEY = 'spendwise_expenses'

export function getExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => {
      return (
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.amount === 'number' &&
        typeof item.category === 'string' &&
        typeof item.date === 'string'
      )
    })
  } catch {
    return []
  }
}

export function saveExpenses(expenses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.isArray(expenses) ? expenses : []))
}

export function addExpense(expense) {
  const expenses = getExpenses()
  expenses.push(expense)
  saveExpenses(expenses)
  return expenses
}

export function updateExpense(id, updates) {
  const expenses = getExpenses().map((e) => (e.id === id ? { ...e, ...updates } : e))
  saveExpenses(expenses)
  return expenses
}

export function deleteExpense(id) {
  const expenses = getExpenses().filter((e) => e.id !== id)
  saveExpenses(expenses)
  return expenses
}

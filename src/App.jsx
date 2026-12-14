import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import Sidebar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Reports from './pages/Reports'
import ExpenseForm from './components/ExpenseForm'
import ConfirmDialog from './components/ConfirmDialog'
import { getExpenses, addExpense, updateExpense, deleteExpense } from './utils/storage'
import { createExpenseId } from './utils/expenseHelpers'
import './App.css'

function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [expenses, setExpenses] = useState(() => getExpenses())
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const formPanelRef = useRef(null)

  useEffect(() => {
    if ((showAddForm || editingExpense) && formPanelRef.current) {
      formPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [showAddForm, editingExpense])

  const pageTitle = useMemo(() => {
    if (location.pathname === '/transactions') return 'Transactions'
    if (location.pathname === '/reports') return 'Reports'
    return 'Dashboard'
  }, [location.pathname])

  function refreshExpenses() {
    setExpenses(getExpenses())
  }

  function handleAddClick() {
    setEditingExpense(null)
    setShowAddForm(true)
    if (location.pathname !== '/transactions') {
      navigate('/transactions')
    }
  }

  function handleSaveNew(data) {
    addExpense({ id: createExpenseId(), ...data })
    refreshExpenses()
    setShowAddForm(false)
  }

  function handleStartEdit(expense) {
    setShowAddForm(false)
    setEditingExpense(expense)
  }

  function handleSaveEdit(data) {
    if (!editingExpense) return
    updateExpense(editingExpense.id, data)
    refreshExpenses()
    setEditingExpense(null)
  }

  function handleDeleteRequest(id) {
    setDeleteTargetId(id)
  }

  function handleConfirmDelete() {
    if (!deleteTargetId) return
    deleteExpense(deleteTargetId)
    refreshExpenses()
    setDeleteTargetId(null)
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-content">
        <header className="app-header">
          <div className="app-header-text">
            <h1 className="app-page-title">{pageTitle}</h1>
            <p className="app-welcome">Welcome back. Here is an overview of your spending.</p>
          </div>
          <button type="button" className="add-expense-btn" onClick={handleAddClick}>
            <Plus size={18} aria-hidden="true" />
            <span>Add Expense</span>
          </button>
        </header>

        {(showAddForm || editingExpense) && (
          <div className="form-panel" ref={formPanelRef}>
            <ExpenseForm
              key={editingExpense ? editingExpense.id : 'new'}
              initialValues={editingExpense}
              submitLabel={editingExpense ? 'Update Expense' : 'Save Expense'}
              onSubmit={editingExpense ? handleSaveEdit : handleSaveNew}
              onCancel={() => {
                setShowAddForm(false)
                setEditingExpense(null)
              }}
            />
          </div>
        )}

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard expenses={expenses} />} />
            <Route
              path="/transactions"
              element={
                <Transactions
                  expenses={expenses}
                  onEdit={handleStartEdit}
                  onDelete={handleDeleteRequest}
                />
              }
            />
            <Route path="/reports" element={<Reports expenses={expenses} />} />
          </Routes>
        </main>

        <ConfirmDialog
          open={Boolean(deleteTargetId)}
          title="Delete expense"
          message="Are you sure you want to delete this expense? This action cannot be undone."
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTargetId(null)}
        />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

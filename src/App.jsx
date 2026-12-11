import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import Sidebar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Reports from './pages/Reports'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="app-content">
          <header className="app-header">
            <div className="app-header-text">
              <h1 className="app-page-title">Dashboard</h1>
              <p className="app-welcome">Welcome back. Here is an overview of your spending.</p>
            </div>
            <Link to="/transactions" className="add-expense-btn" aria-label="Add Expense">
              <Plus size={18} aria-hidden="true" />
              <span>Add Expense</span>
            </Link>
          </header>
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}

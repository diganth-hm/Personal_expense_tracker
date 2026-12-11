import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ReceiptText, BarChart3 } from 'lucide-react'

export default function Navbar() {
  return (
    <header className="app-header">
      <div className="app-brand">SpendWise</div>
      <nav className="app-nav" aria-label="Primary">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/transactions" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <ReceiptText size={18} />
          <span>Transactions</span>
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <BarChart3 size={18} />
          <span>Reports</span>
        </NavLink>
      </nav>
    </header>
  )
}

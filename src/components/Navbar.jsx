import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ReceiptText, BarChart3, Wallet } from 'lucide-react'

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Wallet size={22} aria-hidden="true" />
        <span>SpendWise</span>
      </div>
      <nav className="sidebar-nav" aria-label="Primary">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
          <LayoutDashboard size={18} aria-hidden="true" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/transactions" className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
          <ReceiptText size={18} aria-hidden="true" />
          <span>Transactions</span>
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
          <BarChart3 size={18} aria-hidden="true" />
          <span>Reports</span>
        </NavLink>
      </nav>
    </aside>
  )
}

import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { logout } from '../api/auth'

export function AppLayout() {
  const qc = useQueryClient()
  const nav = useNavigate()

  async function onLogout() {
    await logout()
    qc.clear()
    nav('/auth', { replace: true })
  }

  return (
    <div className="appShell">
      <header className="topbar">
        <div className="container topbarInner">
          <div className="brand">
            <span className="brandDot" />
            <span style={{ letterSpacing: 0.3 }}>Daily HQ</span>
          </div>
          <nav className="nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `pill ${isActive ? 'pillActive' : ''}`}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/settings"
              className={({ isActive }) => `pill ${isActive ? 'pillActive' : ''}`}
            >
              Settings
            </NavLink>
            <button className="pill" onClick={onLogout} type="button" style={{ color: 'var(--muted2)' }}>
              Logout
            </button>
          </nav>
        </div>
      </header>
      <main className="main">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  )
}


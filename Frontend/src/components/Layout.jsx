import { useState } from 'react'
import { CalendarDays, LogOut, Menu, Ticket, X } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { session, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `rounded-xl px-4 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-violet-100 text-violet-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
    }`

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <NavLink to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <span className="grid size-11 place-items-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-200">
              <Ticket size={22} />
            </span>
            <span>
              <span className="block text-lg font-black tracking-tight">Ticketly</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-violet-600">
                Live experiences
              </span>
            </span>
          </NavLink>

          <nav className="hidden items-center gap-2 md:flex">
            <NavLink to="/" className={linkClass}>Discover</NavLink>
            <NavLink to="/bookings" className={linkClass}>My bookings</NavLink>
            {isAdmin && <NavLink to="/admin" className={linkClass}>Manage events</NavLink>}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right">
              <p className="text-sm font-bold">{session?.username}</p>
              <p className="text-xs text-slate-500">{isAdmin ? 'Administrator' : 'Member'}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
              aria-label="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="grid size-11 place-items-center rounded-xl border border-slate-200 md:hidden"
            aria-label="Toggle navigation"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>

        {open && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
            <nav className="flex flex-col gap-2">
              <NavLink to="/" className={linkClass} onClick={() => setOpen(false)}>Discover</NavLink>
              <NavLink to="/bookings" className={linkClass} onClick={() => setOpen(false)}>My bookings</NavLink>
              {isAdmin && <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>Manage events</NavLink>}
              <button type="button" onClick={handleLogout} className="mt-2 flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50">
                <LogOut size={17} /> Log out
              </button>
            </nav>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span className="flex items-center gap-2"><CalendarDays size={16} /> Ticketly Event Booking</span>
          <span>Book the moments that matter.</span>
        </div>
      </footer>
    </div>
  )
}

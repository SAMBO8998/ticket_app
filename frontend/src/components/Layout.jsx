import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'

// [URL, label, permission needed to see the link]
const links = [
  ['/venues', 'Venues', 'venue.view'],
  ['/events', 'Events', 'event.view'],
  ['/ticket-types', 'Ticket Types', 'ticket_type.view'],
  ['/attendees', 'Attendees', 'attendee.view'],
  ['/registrations', 'Registrations', 'registration.view'],
  ['/payments', 'Payments', 'payment.view'],
  ['/staff', 'Staff', 'staff.view'],
  ['/users', 'Users', 'user.view'],
  ['/roles', 'Roles', 'role.view'],
]

export default function Layout() {
  const { user, logout, can } = useAuth()
  const [open, setOpen] = useState(false) // phone menu

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-slate-900 text-white md:flex md:w-60 md:shrink-0 md:flex-col">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-bold">🎫 Ticket System</h1>
          <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}
            className="rounded-lg px-3 py-1 text-2xl hover:bg-slate-800 md:hidden">
            {open ? '×' : '☰'}
          </button>
        </div>

        <div className={`${open ? 'flex' : 'hidden'} flex-col px-4 pb-4 md:flex md:flex-1`}>
          <nav className="flex flex-col gap-1">
            {links
              .filter(([, , permission]) => can(permission))
              .map(([to, label]) => (
                <NavLink key={to} to={to} onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 ${isActive ? 'bg-blue-600' : 'hover:bg-slate-800'}`
                  }>
                  {label}
                </NavLink>
              ))}
          </nav>

          <div className="mt-4 border-t border-slate-700 pt-4 md:mt-auto">
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-slate-400">{user.role}</p>
            <button onClick={logout}
              className="mt-2 w-full rounded-lg bg-slate-700 py-2 hover:bg-red-600">
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  )
}
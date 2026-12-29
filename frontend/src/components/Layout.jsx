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

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-col bg-slate-900 p-4 text-white md:w-60">
        <h1 className="mb-4 text-xl font-bold">🎫 Ticket System</h1>

        <nav className="flex flex-wrap gap-1 md:flex-col">
          {links
            .filter(([, , permission]) => can(permission))
            .map(([to, label]) => (
              <NavLink key={to} to={to}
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
      </aside>

      <main className="flex-1 overflow-x-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}
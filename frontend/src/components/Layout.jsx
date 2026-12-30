import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'

// [URL, label, permission needed to see the link]
const links = [
  ['/', 'Dashboard', null],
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

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 md:flex-row">
      <aside className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white shadow-xl md:flex md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-xl shadow-md shadow-blue-600/25">
              🎫
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">Ticket System</h1>
              <p className="text-[11px] font-medium text-slate-400">Management Console</p>
            </div>
          </div>

          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
            className="rounded-xl border border-slate-700/70 bg-slate-800/60 px-3 py-1.5 text-xl leading-none text-slate-200 transition hover:bg-slate-800 hover:text-white md:hidden"
          >
            {open ? '×' : '☰'}
          </button>
        </div>

        <div className={`${open ? 'flex' : 'hidden'} flex-col px-3 py-4 md:flex md:flex-1`}>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Navigation
          </p>

          <nav className="flex flex-col gap-1">
            {links
              .filter(([, , permission]) => !permission || can(permission))
              .map(([to, label]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{label}</span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                          isActive ? 'bg-white opacity-100' : 'bg-blue-400 opacity-0 group-hover:opacity-60'
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              ))}
          </nav>

          <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-800/50 p-3.5 backdrop-blur md:mt-auto">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-sm font-bold text-white shadow-inner">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                <p className="truncate text-xs text-slate-400">{user.role}</p>
              </div>
            </div>

            <button
              onClick={logout}
              className="mt-3 w-full rounded-xl border border-slate-700/80 bg-slate-900/80 py-2 text-sm font-medium text-slate-200 transition hover:border-red-500/50 hover:bg-red-600 hover:text-white active:scale-[0.99]"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
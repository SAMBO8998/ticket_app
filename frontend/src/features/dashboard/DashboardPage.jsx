import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../lib/api'
import { useAuth } from '../auth/authContext'

// [key from the API, label, icon, colours]
const cards = [
  ['events', 'Events', '📅', 'from-blue-500 to-indigo-600'],
  ['registrations', 'Active registrations', '🎟️', 'from-violet-500 to-fuchsia-600'],
  ['checked_in', 'Checked in', '✅', 'from-emerald-500 to-teal-600'],
  ['revenue', 'Revenue', '💰', 'from-amber-500 to-orange-600'],
]

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Welcome, {user.name} 👋</h2>
        <p className="text-slate-500">Here is what is happening now.</p>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {!data && !error && <p>Loading...</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.filter(([key]) => key in data.stats).map(([key, label, icon, colors]) => (
              <div key={key} className={`rounded-2xl bg-gradient-to-br ${colors} p-5 text-white shadow-lg`}>
                <span className="text-2xl">{icon}</span>
                <p className="mt-3 text-3xl font-bold">
                  {key === 'revenue' ? `$${data.stats[key].toFixed(2)}` : data.stats[key]}
                </p>
                <p className="text-sm text-white/80">{label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <h3 className="mb-4 text-lg font-bold">Upcoming events</h3>

            {data.events.length === 0 && <p className="text-slate-500">No upcoming events.</p>}

            <ul className="space-y-5">
              {data.events.map((event) => {
                const percent = event.capacity ? Math.round((event.sold / event.capacity) * 100) : 0

                return (
                  <li key={event.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-semibold">{event.title}</p>
                        <p className="text-sm text-slate-500">
                          {event.starts_at.slice(0, 10)} · {event.venue}
                        </p>
                      </div>
                      <p className="text-sm font-medium">
                        {event.sold} / {event.capacity} tickets ({percent}%)
                      </p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${percent}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
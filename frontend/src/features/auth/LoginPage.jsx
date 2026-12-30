import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { errorMessage } from '../../lib/api'
import { useAuth } from './authContext'

const features = ['Manage events and venues', 'Sell tickets without overbooking', 'Check in attendees fast']

// Bar widths for the decorative barcode on the sample ticket
const bars = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 4, 2, 1, 1, 3, 1, 2, 4, 1, 2, 1, 3]

const inputStyle = 'w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 text-sm text-slate-900 transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15'

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400">
      <path d={path} />
    </svg>
  )
}

export default function LoginPage() {
  const { user, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      await login(email, password)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4 sm:p-6">
      {/* Soft coloured lights behind the card */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-sky-500/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-1/4 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-indigo-950/60 md:grid-cols-2">
        {/* Left panel: hidden on phones */}
        <div className="relative hidden flex-col justify-between gap-8 overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-10 text-white md:flex">
          <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full border-[40px] border-white/10" />

          <div>
            <h2 className="text-3xl leading-tight font-extrabold tracking-tight">
              Event Ticket<br />Registration
            </h2>
            <p className="mt-3 text-sm text-indigo-100">
              One place for venues, ticket sales and gate check-ins.
            </p>
          </div>

          {/* Sample ticket drawn with CSS */}
          <div aria-hidden="true" className="-rotate-3 rounded-2xl bg-white text-slate-800 shadow-2xl transition duration-300 hover:rotate-0">
            <div className="p-5">
              <p className="text-[11px] font-bold tracking-widest text-violet-600 uppercase">Admit one</p>
              <p className="mt-1 text-lg font-bold">Your next event</p>
              <p className="text-xs text-slate-500">VIP · Row A · Seat 01</p>
            </div>
            <div className="relative border-t-2 border-dashed border-slate-200">
              <span className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-violet-600" />
              <span className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-violet-600" />
            </div>
            <div className="flex h-16 items-stretch justify-center gap-[3px] p-4">
              {bars.map((width, i) => (
                <span key={i} className="bg-slate-800" style={{ width }} />
              ))}
            </div>
          </div>

          <ul className="space-y-2.5 text-sm">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">✓</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col justify-center space-y-5 p-8 sm:p-12">
          <div>
            <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-2xl shadow-lg shadow-violet-600/30">
              🎫
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
            </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <div className="relative">
              <Icon path="M4 6h16v12H4zM4 7l8 6 8-6" />
              <input type="email" value={email} required autoFocus autoComplete="username"
                placeholder="you@example.com" className={`${inputStyle} pr-4`}
                onChange={(e) => setEmail(e.target.value)} />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <div className="relative">
              <Icon path="M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3" />
              <input type={showPassword ? 'text' : 'password'} value={password} required
                autoComplete="current-password" placeholder="••••••••" className={`${inputStyle} pr-16`}
                onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-2 my-2 rounded-lg px-2.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50">
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <button disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60">
            {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {busy ? 'Signing in...' : 'Sign in →'}
          </button>
        </form>
      </div>
    </div>
  )
}
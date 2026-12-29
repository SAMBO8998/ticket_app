import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { errorMessage } from '../../lib/api'
import { useAuth } from './authContext'

const features = ['Manage events and venues', 'Sell tickets without overbooking', 'Check in attendees fast']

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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-800 p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        {/* Left panel: hidden on phones */}
        <div className="hidden flex-col justify-center bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-white md:flex">
          <span className="text-6xl">🎫</span>
          <h2 className="mt-6 text-3xl font-bold leading-tight">Event Ticket Registration</h2>
          <ul className="mt-6 space-y-3 text-blue-100">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm">✓</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-8 sm:p-10">
          <div>
            <span className="text-4xl md:hidden">🎫</span>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
            <p className="mt-1 text-sm text-slate-500">Sign in to your staff account</p>
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <label className="block space-y-1">
            <span className="text-sm font-medium">Email</span>
            <input type="email" value={email} required autoFocus autoComplete="username"
              placeholder="you@example.com" onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium">Password</span>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} value={password} required
                autoComplete="current-password" placeholder="••••••••" className="pr-16"
                onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 text-sm font-medium text-blue-600">
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <button disabled={busy}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 disabled:opacity-50">
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { errorMessage } from '../../lib/api'
import { useAuth } from './authContext'

export default function LoginPage() {
  const { user, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-2xl font-bold text-blue-700">
          Event Ticket System
        </h1>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <label className="block space-y-1">
          <span className="text-sm font-medium">Email</span>
          <input type="email" value={email} required autoFocus
            onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Password</span>
          <input type="password" value={password} required
            onChange={(e) => setPassword(e.target.value)} />
        </label>

        <button disabled={busy}
          className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
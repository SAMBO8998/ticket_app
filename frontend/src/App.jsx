import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import AuthProvider from './features/auth/AuthProvider'
import LoginPage from './features/auth/LoginPage'
import { useAuth } from './features/auth/authContext'

// Only logged-in users can see the pages inside
function Protected() {
  const { user, loading } = useAuth()

  if (loading) return <p className="p-6">Loading...</p>

  return user ? <Layout /> : <Navigate to="/login" replace />
}

function Home() {
  const { user } = useAuth()

  return <h2 className="text-2xl font-bold">Welcome, {user.name} 👋</h2>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<Protected />}>
            <Route path="/" element={<Home />} />
            <Route path="*" element={<p>This page is not built yet.</p>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
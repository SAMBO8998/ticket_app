  import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
  import Layout from './components/Layout'
  import AuthProvider from './features/auth/AuthProvider'
  import LoginPage from './features/auth/LoginPage'
  import { useAuth } from './features/auth/authContext'
  import VenuesPage from './features/venues/VenuesPage'
  import TicketTypesPage from './features/ticket-types/TicketTypesPage'
  import AttendeesPage from './features/attendees/AttendeesPage'
  import RegistrationsPage from './features/registrations/RegistrationsPage'
  import PaymentsPage from './features/payments/PaymentsPage'
  import StaffPage from './features/staff/StaffPage'
  import UsersPage from './features/users/UsersPage'
  import RolesPage from './features/roles/RolesPage'
  import EventsPage from './features/events/EventsPage'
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
              <Route path="/venues" element={<VenuesPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/ticket-types" element={<TicketTypesPage />} />
              <Route path="/attendees" element={<AttendeesPage />} />
              <Route path="/registrations" element={<RegistrationsPage />} />
              <Route path="/payments" element={<PaymentsPage />} />
              <Route path="/staff" element={<StaffPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/roles" element={<RolesPage />} />
              <Route path="*" element={<p>This page is not built yet.</p>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    )
  }
import CrudPage from '../../components/CrudPage'
import api from '../../lib/api'

function paymentStatus(registration) {
  const payments = registration.payments ?? []
  if (payments.some((p) => p.status === 'paid')) return 'paid'

  const latest = [...payments].sort((a, b) => b.id - a.id)[0]
  return latest?.status ?? 'unpaid'
}

const columns = [
  { label: 'Attendee', value: (r) => r.attendee?.name },
  { label: 'Event', value: (r) => r.ticket_type?.event?.title },
  { label: 'Ticket', value: (r) => r.ticket_type?.name },
  { label: 'Price', value: (r) => `$${r.ticket_price}` },
  { label: 'Date', value: (r) => r.registration_date.slice(0, 10) },
  { label: 'Payment', value: paymentStatus },
  { label: 'Status', value: (r) => r.status },
  { label: 'Attendance', value: (r) => r.attendance_status.replaceAll('_', ' ') },
]

const fields = [
  {
    name: 'attendee_id', label: 'Attendee', type: 'select', source: '/attendees',
    createOnly: true,
  },
  {
    name: 'ticket_type_id', label: 'Ticket', type: 'select', source: '/ticket-types',
    optionLabel: (t) => `${t.event?.title} - ${t.name} ($${t.price})`,
  },
  {
    name: 'status', label: 'Status', type: 'select',
    options: ['active', 'cancelled'], editOnly: true,
  },
  {
    name: 'attendance_status', label: 'Attendance', type: 'select',
    options: ['not_checked_in', 'attended', 'absent'], editOnly: true,
  },
]

// Extra buttons on each row
function rowActions(registration, run, can) {
  if (registration.status !== 'active') return null

  return (
    <>
      {can('registration.checkin') && registration.attendance_status !== 'attended' && (
        <button className="text-green-600"
          onClick={() => run(() => api.post(`/registrations/${registration.id}/check-in`))}>
          Check-in
        </button>
      )}
      {can('registration.update') && (
        <button className="p-2 rounded-lg bg-gray-400 text-white"
          onClick={() => {
            if (window.confirm('Cancel this registration?')) {
              run(() => api.put(`/registrations/${registration.id}`, { status: 'cancelled' }))
            }
          }}>
          Cancel
        </button>
      )}
    </>
  )
}

export default function RegistrationsPage() {
  return (
    <CrudPage title="Registrations" endpoint="/registrations" permission="registration"
      columns={columns} fields={fields} rowActions={rowActions} />
  )
}
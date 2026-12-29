import CrudPage from '../../components/CrudPage'

const methods = ['cash', 'card', 'bank_transfer']

const columns = [
  { label: 'Attendee', value: (p) => p.registration?.attendee?.name },
  { label: 'Registration', value: (p) => `#${p.registration_id}` },
  { label: 'Amount', value: (p) => `$${p.amount}` },
  { label: 'Method', value: (p) => p.method.replace('_', ' ') },
  { label: 'Status', value: (p) => p.status },
  { label: 'Paid at', value: (p) => p.paid_at?.slice(0, 10) ?? '-' },
]

const fields = [
  {
    name: 'registration_id', label: 'Registration', type: 'select', source: '/registrations',
    optionLabel: (r) =>
      `#${r.id} ${r.attendee?.name} - ${r.ticket_type?.event?.title} ($${r.ticket_price})`,
    createOnly: true,
  },
  { name: 'method', label: 'Method', type: 'select', options: methods },
  // A new payment cannot start as refunded, so there are two status fields
  {
    name: 'status', label: 'Status', type: 'select',
    options: ['pending', 'paid', 'failed'], createOnly: true,
  },
  {
    name: 'status', label: 'Status', type: 'select',
    options: ['pending', 'paid', 'failed', 'refunded'], editOnly: true,
  },
]

export default function PaymentsPage() {
  return (
    <CrudPage title="Payments" endpoint="/payments" permission="payment"
      columns={columns} fields={fields} />
  )
}
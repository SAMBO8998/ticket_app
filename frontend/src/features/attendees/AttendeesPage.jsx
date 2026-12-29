import CrudPage from '../../components/CrudPage'

const columns = [
  { label: 'Name', value: (attendee) => attendee.name },
  { label: 'Email', value: (attendee) => attendee.email },
  { label: 'Phone', value: (attendee) => attendee.phone ?? '-' },
]

const fields = [
  { name: 'name', label: 'Name' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone', optional: true },
]

export default function AttendeesPage() {
  return (
    <CrudPage title="Attendees" endpoint="/attendees" permission="attendee"
      columns={columns} fields={fields} searchable />
  )
}
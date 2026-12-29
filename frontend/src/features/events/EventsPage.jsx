import CrudPage from '../../components/CrudPage'

const formatDate = (value) => value.slice(0, 16).replace('T', ' ')

const columns = [
  { label: 'Title', value: (event) => event.title },
  { label: 'Venue', value: (event) => event.venue?.name },
  { label: 'Starts', value: (event) => formatDate(event.starts_at) },
  { label: 'Ends', value: (event) => formatDate(event.ends_at) },
  { label: 'Status', value: (event) => event.status },
]

const fields = [
  { name: 'title', label: 'Title' },
  { name: 'venue_id', label: 'Venue', type: 'select', source: '/venues' },
  { name: 'description', label: 'Description', type: 'textarea', optional: true },
  { name: 'starts_at', label: 'Starts at', type: 'datetime-local' },
  { name: 'ends_at', label: 'Ends at', type: 'datetime-local' },
  { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published', 'cancelled'] },
]

export default function EventsPage() {
  return (
    <CrudPage title="Events" endpoint="/events" permission="event"
      columns={columns} fields={fields} />
  )
}
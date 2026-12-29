import CrudPage from '../../components/CrudPage'

const columns = [
  { label: 'Event', value: (ticket) => ticket.event?.title },
  { label: 'Name', value: (ticket) => ticket.name },
  { label: 'Price', value: (ticket) => `$${ticket.price}` },
  { label: 'Capacity', value: (ticket) => ticket.capacity },
]

const fields = [
  // The event cannot be changed after the ticket type is created
  {
    name: 'event_id', label: 'Event', type: 'select', source: '/events',
    optionLabel: (event) => event.title, createOnly: true,
  },
  { name: 'name', label: 'Name' },
  { name: 'price', label: 'Price ($)', type: 'number' },
  { name: 'capacity', label: 'Capacity', type: 'number' },
]

export default function TicketTypesPage() {
  return (
    <CrudPage title="Ticket Types" endpoint="/ticket-types" permission="ticket_type"
      columns={columns} fields={fields} />
  )
}
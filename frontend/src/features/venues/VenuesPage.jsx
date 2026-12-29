import CrudPage from '../../components/CrudPage'

const columns = [
  { label: 'Name', value: (venue) => venue.name },
  { label: 'Address', value: (venue) => venue.address },
  { label: 'Capacity', value: (venue) => venue.capacity },
]

const fields = [
  { name: 'name', label: 'Name' },
  { name: 'address', label: 'Address' },
  { name: 'capacity', label: 'Capacity', type: 'number' },
]

export default function VenuesPage() {
  return (
    <CrudPage title="Venues" endpoint="/venues" permission="venue"
      columns={columns} fields={fields} />
  )
}
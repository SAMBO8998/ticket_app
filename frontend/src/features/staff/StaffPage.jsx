import CrudPage from '../../components/CrudPage'

const columns = [
  { label: 'Name', value: (staff) => staff.user?.name },
  { label: 'Email', value: (staff) => staff.user?.email },
  { label: 'Position', value: (staff) => staff.position },
  { label: 'Phone', value: (staff) => staff.phone ?? '-' },
]

const fields = [
  {
    name: 'user_id', label: 'User account', type: 'select', source: '/users',
    createOnly: true,
  },
  { name: 'position', label: 'Position' },
  { name: 'phone', label: 'Phone', optional: true },
]

export default function StaffPage() {
  return (
    <CrudPage title="Staff" endpoint="/staff" permission="staff"
      columns={columns} fields={fields} />
  )
}
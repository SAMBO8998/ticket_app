import CrudPage from '../../components/CrudPage'

const columns = [
  { label: 'Name', value: (user) => user.name },
  { label: 'Email', value: (user) => user.email },
  { label: 'Role', value: (user) => user.role?.name },
  { label: 'Position', value: (user) => user.staff?.position ?? '-' },
]

const fields = [
  { name: 'name', label: 'Name' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'role_id', label: 'Role', type: 'select', source: '/roles' },
  { name: 'password', label: 'Password (min 8)', type: 'password', createOnly: true },
  {
    name: 'password', label: 'New password (leave empty to keep)', type: 'password',
    optional: true, editOnly: true,
  },
  // Staff details are edited later on the Staff page
  { name: 'position', label: 'Position', createOnly: true },
  { name: 'phone', label: 'Phone', optional: true, createOnly: true },
]

export default function UsersPage() {
  return (
    <CrudPage title="Users" endpoint="/users" permission="user"
      columns={columns} fields={fields} />
  )
}
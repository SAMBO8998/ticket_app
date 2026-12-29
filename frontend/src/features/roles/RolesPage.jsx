import CrudPage from '../../components/CrudPage'

const columns = [
  { label: 'Role', value: (role) => role.name },
  { label: 'Users', value: (role) => role.users_count },
  { label: 'Permissions', value: (role) => role.permissions.length },
]

const fields = [
  { name: 'name', label: 'Role name' },
  {
    name: 'permissions', label: 'Permissions', type: 'checkboxes', source: '/permissions',
    optionValue: (permission) => permission.name,
  },
]

// The API gives permission objects, but the checkboxes need their names
const toForm = (role) => ({ permissions: role.permissions.map((p) => p.name) })

export default function RolesPage() {
  return (
    <CrudPage title="Roles" endpoint="/roles" permission="role"
      columns={columns} fields={fields} toForm={toForm} />
  )
}
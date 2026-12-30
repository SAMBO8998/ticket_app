import { useEffect, useState } from 'react'
import api, { errorMessage } from '../lib/api'
import { useAuth } from '../features/auth/authContext'
import Modal from './Modal'
import FormField from './FormField'

const PER_PAGE = 10

export default function CrudPage({
  title, endpoint, permission, columns, fields,
  toForm, rowActions,
}) {
  const { can } = useAuth()
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [version, setVersion] = useState(0)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null = form closed
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  const reload = () => setVersion((v) => v + 1)

  // Load every page from the API, so search and totals cover all records
  useEffect(() => {
    let ignore = false

    async function load() {
      const { data } = await api.get(endpoint)
      let all = data.data ?? data // some endpoints return a plain list
      if (ignore) return

      // Show the first records immediately
      setRows(all)
      setLoading(false)

      for (let p = 2; p <= (data.last_page ?? 1); p++) {
        const next = await api.get(endpoint, { params: { page: p } })
        if (ignore) return
        all = all.concat(next.data.data)
        setRows(all)
      }
    }

    load().catch((err) => {
      setError(errorMessage(err))
      setLoading(false)
    })

    return () => { ignore = true }
  }, [endpoint, version])

  // Search looks at the text of every column
  const keyword = search.trim().toLowerCase()
  const filtered = rows.filter((row) =>
    columns.some((column) =>
      String(column.value(row) ?? '').toLowerCase().includes(keyword)))

  const lastPage = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const currentPage = Math.min(page, lastPage)
  const visibleRows = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE)

  // Summary cards: total, plus one card for each status
  const stats = { Total: rows.length }
  rows.forEach((row) => {
    if (row.status) stats[row.status] = (stats[row.status] ?? 0) + 1
  })

  function openForm(row) {
    const values = {}

    fields.forEach((field) => {
      let value = row?.[field.name] ?? (field.type === 'checkboxes' ? [] : '')
      if (field.type === 'datetime-local') value = value.slice(0, 16)
      values[field.name] = value
    })

    setForm(row && toForm ? { ...values, ...toForm(row) } : values)
    setFormError('')
    setEditing(row ?? {})
  }

  const visibleFields = fields.filter((field) =>
    editing?.id ? !field.createOnly : !field.editOnly)

  async function save(event) {
    event.preventDefault()
    setFormError('')

    const body = Object.fromEntries(
      visibleFields.map((field) => [field.name, form[field.name]]))

    try {
      if (editing.id) await api.put(`${endpoint}/${editing.id}`, body)
      else await api.post(endpoint, body)

      setEditing(null)
      setError('')
      reload()
    } catch (err) {
      setFormError(errorMessage(err))
    }
  }

  // Run one row action, then refresh the table
  async function run(action) {
    setError('')

    try {
      await action()
      reload()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  function remove(row) {
    if (window.confirm('Delete this record?')) {
      run(() => api.delete(`${endpoint}/${row.id}`))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{title}</h2>

        {can(`${permission}.create`) && (
          <button onClick={() => openForm(null)}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 sm:w-auto">
            + New
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(stats).map(([label, count]) => (
          <div key={label} className="rounded-xl bg-blue-500 p-4 shadow text-white">
            <p className="text-sm capitalize text-white">{label}</p>
            <p className="text-2xl font-bold">{count}</p>
          </div>
        ))}
      </div>

      <input placeholder={`Search ${title.toLowerCase()}...`} value={search}
        className="border border-slate-300 bg-white sm:max-w-sm"
        onChange={(e) => { setSearch(e.target.value); setPage(1) }} />

      {error && <p className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

      {/* Phones show each row as a card; wider screens show a table */}
      <div className="rounded-xl md:overflow-x-auto md:bg-white md:shadow">
        <table className="block w-full text-left text-sm md:table">
          <thead className="hidden bg-slate-800 text-white md:table-header-group">
            <tr>
              {columns.map((column) => <th key={column.label} className="p-3">{column.label}</th>)}
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="block space-y-3 md:table-row-group">
            {visibleRows.map((row) => (
              <tr key={row.id}
                className="block rounded-xl bg-white shadow md:table-row md:rounded-none md:border-t md:border-slate-200 md:shadow-none">
                {columns.map((column) => (
                  <td key={column.label} className="flex justify-between gap-4 px-4 py-2 md:table-cell md:p-3">
                    <span className="font-semibold text-slate-500 md:hidden">{column.label}</span>
                    <span className="break-words text-right md:text-left">{column.value(row)}</span>
                  </td>
                ))}
                <td className="flex flex-wrap justify-end gap-4 border-t border-slate-100 px-4 py-3 md:table-cell md:space-x-3 md:whitespace-nowrap md:border-0 md:p-3">
                  {rowActions?.(row, run, can)}
                  {can(`${permission}.update`) && (
                    <button onClick={() => openForm(row)} className="p-2 bg-blue-500 rounded-lg text-white"><i className="fa-solid fa-pen-to-square mr-1"></i>Edit</button>
                  )}
                  {can(`${permission}.delete`) && (
                    <button onClick={() => remove(row)} className="bg-red-600 p-2 text-white rounded-lg"><i className="fa-solid fa-trash mr-1"></i>Delete</button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr className="block md:table-row">
                <td className="block p-4 text-slate-500 md:table-cell text-2xl" colSpan={columns.length + 1}>{loading ? 'Loading...' : 'No records.'}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {lastPage > 1 && (
        <div className="flex items-center gap-3">
          <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}
            className="disabled:opacity-40">← Previous</button>
          <span>Page {currentPage} of {lastPage}</span>
          <button disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}
            className="disabled:opacity-40">Next →</button>
        </div>
      )}

      {editing && (
        <Modal title={`${editing.id ? 'Edit' : 'New'} - ${title}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3">
            {formError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</p>}

            {visibleFields.map((field) => (
              <FormField key={field.name} field={field} value={form[field.name]}
                onChange={(value) => setForm((old) => ({ ...old, [field.name]: value }))} />
            ))}

            <button className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white">Save</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
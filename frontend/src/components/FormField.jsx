import { useEffect, useState } from 'react'
import api from '../lib/api'

// Dropdowns need every record, so read all the pages
async function fetchAll(url) {
  const items = []
  let page = 1
  let lastPage = 1

  do {
    const { data } = await api.get(url, { params: { page } })
    items.push(...(data.data ?? data))
    lastPage = data.last_page ?? 1
    page++
  } while (page <= lastPage)

  return items
}

export default function FormField({ field, value, onChange }) {
  const { label, type = 'text', options, source, optionLabel, optionValue, optional } = field
  const [loaded, setLoaded] = useState([])

  useEffect(() => {
    if (source) fetchAll(source).then(setLoaded).catch(() => setLoaded([]))
  }, [source])

  const choices = source
    ? loaded.map((item) => [
      optionValue ? optionValue(item) : item.id,
      optionLabel ? optionLabel(item) : item.name,
    ])
    : (options ?? []).map((option) => [option, option])

  if (type === 'checkboxes') {
    const toggle = (choice) => onChange(value.includes(choice)
      ? value.filter((v) => v !== choice)
      : [...value, choice])

    return (
      <fieldset>
        <legend className="text-sm font-medium">{label}</legend>
        <div className="grid max-h-60 grid-cols-2 gap-1 overflow-y-auto text-sm">
          {choices.map(([choice, text]) => (
            <label key={choice} className="flex items-center gap-2">
              <input type="checkbox" className="!w-auto" checked={value.includes(choice)}
                onChange={() => toggle(choice)} />
              {text}
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  const props = {
    value: value ?? '',
    required: !optional,
    onChange: (e) => onChange(e.target.value),
  }

  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>

      {type === 'select' ? (
        <select {...props}>
          <option value="">-- Select --</option>
          {choices.map(([choice, text]) => <option key={choice} value={choice}>{text}</option>)}
        </select>
      ) : type === 'textarea' ? (
        <textarea {...props} rows={3} />
      ) : (
        <input {...props} type={type} step={type === 'number' ? 'any' : undefined} />
      )}
    </label>
  )
}
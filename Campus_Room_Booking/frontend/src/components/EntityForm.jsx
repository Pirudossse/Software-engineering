import PropTypes from 'prop-types'
import { useState } from 'react'

function localTime(value) {
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19)
}

function initialValues(fields, item) {
  return Object.fromEntries(fields.map(field => {
    const value = item?.[field.name] ?? field.initial ?? ''
    if (field.type === 'datetime-local' && value) return [field.name, localTime(value)]
    if (field.type === 'tags' && Array.isArray(value)) return [field.name, value.join(', ')]
    return [field.name, value]
  }))
}

function toPayload(fields, values) {
  return Object.fromEntries(fields.map(({ name, type, source }) => {
    const value = values[name]
    if (type === 'datetime-local') return [name, new Date(value).toISOString()]
    if (type === 'number' || source) return [name, Number(value)]
    if (type === 'tags') return [name, value.split(',').map(tag => tag.trim()).filter(Boolean)]
    return [name, typeof value === 'string' ? value.trim() : value]
  }))
}

export default function EntityForm({ fields, item, lookups, busy, onSave, onCancel }) {
  const [values, setValues] = useState(() => initialValues(fields, item))
  const change = (name, value) => setValues(previous => ({ ...previous, [name]: value }))

  return (
    <form className="entity-form" onSubmit={event => {
      event.preventDefault()
      onSave(toPayload(fields, values))
    }}>
      {fields.map(field => {
        const { name, label, type, source, placeholder } = field
        if (type === 'checkbox') {
          return <label className="checkbox" key={name}><input type="checkbox" checked={values[name]} onChange={event => change(name, event.target.checked)} />{label}</label>
        }

        if (type === 'select') {
          const options = field.options ?? (lookups[source] ?? [])
            .filter(option => source !== 'rooms' || option.available || option.id === item?.roomId)
            .map(option => [option.id, option.name])
          return (
            <label key={name}>{label}
              <select required value={values[name]} onChange={event => change(name, event.target.value)}>
                <option value="">Choisir…</option>
                {values[name] !== '' && !options.some(([id]) => String(id) === String(values[name])) && (
                  <option value={values[name]} disabled>Profil ou salle indisponible</option>
                )}
                {options.map(([id, caption]) => <option key={id} value={id}>{caption}</option>)}
              </select>
            </label>
          )
        }

        return (
          <label key={name}>{label}
            <input
              type={type === 'tags' ? 'text' : type ?? 'text'}
              required={type !== 'tags'}
              min={type === 'number' ? 1 : undefined}
              step={type === 'datetime-local' ? 1 : undefined}
              placeholder={placeholder}
              value={values[name]}
              onChange={event => change(name, event.target.value)}
            />
          </label>
        )
      })}
      <div className="dialog-actions">
        <button type="button" className="button secondary" onClick={onCancel} disabled={busy}>Annuler</button>
        <button type="submit" className="button primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  )
}

EntityForm.propTypes = {
  fields: PropTypes.arrayOf(PropTypes.shape({ name: PropTypes.string.isRequired, label: PropTypes.string.isRequired })).isRequired,
  item: PropTypes.object,
  lookups: PropTypes.object.isRequired,
  busy: PropTypes.bool.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired
}

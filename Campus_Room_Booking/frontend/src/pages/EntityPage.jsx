import PropTypes from 'prop-types'
import { useState } from 'react'
import { Plus, RefreshCw, Search } from 'lucide-react'
import EntityForm from '../components/EntityForm.jsx'
import EntityRow from '../components/EntityRow.jsx'
import Modal from '../components/Modal.jsx'
import { entities } from '../entities.js'
import useCollection from '../hooks/useCollection.js'

export default function EntityPage({ resource, lookups = {}, lookupError = '' }) {
  const entity = entities[resource]
  const collection = useCollection('/' + resource)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const getTitle = item => entity.titleOf(item, lookups)
  const getDetail = item => entity.detailOf(item, lookups)
  const visible = collection.items.filter(item =>
    (getTitle(item) + ' ' + getDetail(item)).toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))
  )

  function open(type, item = null) {
    setError('')
    setNotice('')
    setDialog({ type, item })
  }

  async function submit(action, success) {
    setBusy(true)
    setError('')
    try {
      await action()
      setDialog(null)
      setNotice(success)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="page-title split">
        <div><h1>{entity.title}</h1><p>{entity.description}</p></div>
        <button type="button" className="button primary" onClick={() => open('create')} disabled={collection.status !== 'ready'}>
          <Plus size={18} /> {entity.create}
        </button>
      </div>
      <section className="panel" aria-label={entity.title}>
        <div className="list-toolbar">
          <label className="search"><Search size={17} aria-hidden="true" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Rechercher…" aria-label={'Rechercher dans ' + entity.title} /></label>
          <button type="button" className="icon-btn" onClick={collection.reload} disabled={collection.status === 'loading'} aria-label="Actualiser" title="Actualiser"><RefreshCw size={17} /></button>
        </div>
        {notice && <p className="notice" role="status">{notice}</p>}
        {collection.status === 'loading' && <p className="empty" role="status">Chargement…</p>}
        {collection.status === 'error' && <p className="alert" role="alert">{collection.error}</p>}
        {collection.status === 'ready' && (
          visible.length ? (
            <ul className="entity-list">
              {visible.map(item => (
                <EntityRow key={item.id} title={getTitle(item)} detail={getDetail(item)} badge={entity.badgeOf?.(item)}
                  icon={entity.icon} onEdit={() => open('edit', item)} onDelete={() => open('delete', item)} />
              ))}
            </ul>
          ) : <p className="empty">{query.trim() ? 'Aucun résultat pour cette recherche.' : 'Aucun élément enregistré.'}</p>
        )}
      </section>
      {dialog && (
        <Modal title={dialog.type === 'delete' ? 'Confirmer la suppression' :
          dialog.type === 'edit' ? 'Modifier ' + getTitle(dialog.item) : entity.create}
          busy={busy} onClose={() => setDialog(null)}>
          {error && <p className="alert" role="alert">{error}</p>}
          {dialog.type === 'delete' ? (
            <>
              <p>Supprimer « {getTitle(dialog.item)} » ?</p>
              <div className="dialog-actions">
                <button type="button" className="button secondary" disabled={busy} onClick={() => setDialog(null)}>Annuler</button>
                <button type="button" className="button destructive" disabled={busy}
                  onClick={() => submit(() => collection.remove(dialog.item.id), 'Suppression réussie.')}>Supprimer</button>
              </div>
            </>
          ) : lookupError ? <p className="alert" role="alert">{lookupError}</p> : (
            <EntityForm fields={entity.fields} item={dialog.item} lookups={lookups} busy={busy}
              onCancel={() => setDialog(null)}
              onSave={values => submit(() => collection.save(values, dialog.item?.id), 'Enregistrement réussi.')} />
          )}
        </Modal>
      )}
    </>
  )
}

EntityPage.propTypes = {
  resource: PropTypes.oneOf(Object.keys(entities)).isRequired,
  lookups: PropTypes.object,
  lookupError: PropTypes.string
}

export function BookingsPage() {
  const rooms = useCollection('/rooms')
  const users = useCollection('/users')
  const lookupError = rooms.error || users.error ||
    (rooms.status === 'ready' && users.status === 'ready' && (!rooms.items.length || !users.items.length)
      ? 'Une salle et un utilisateur doivent être enregistrés avant de choisir un créneau.' : '')

  return <EntityPage resource="bookings" lookups={{ rooms: rooms.items, users: users.items }} lookupError={lookupError} />
}

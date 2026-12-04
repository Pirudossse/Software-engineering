import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function useCollection(path) {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    setError('')
    api(path, { signal: controller.signal })
      .then(data => {
        if (controller.signal.aborted) return
        setItems(data)
        setStatus('ready')
      })
      .catch(error => {
        if (controller.signal.aborted) return
        setError(error.message)
        setStatus('error')
      })
    return () => controller.abort()
  }, [path, revision])

  async function save(values, id) {
    const record = await api(id == null ? path : path + '/' + id, {
      method: id == null ? 'POST' : 'PUT',
      body: values
    })
    setItems(previous => [...previous.filter(item => item.id !== record.id), record].sort((a, b) => a.id - b.id))
  }

  async function remove(id) {
    await api(path + '/' + id, { method: 'DELETE' })
    setItems(previous => previous.filter(item => item.id !== id))
  }

  return { items, status, error, reload: () => setRevision(value => value + 1), save, remove }
}

const messages = {
  'Room already booked for this time': 'Cette salle est déjà réservée sur ce créneau.',
  'End time must be after start time': 'La fin doit être après le début du créneau.',
  'Email already in use': 'Cette adresse e-mail est déjà utilisée.',
  'Building already exists': 'Ce bâtiment existe déjà.'
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch('/api' + path, {
    method,
    signal,
    ...(body === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
  })

  if (response.status === 204) return null

  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new Error(messages[data?.error] ?? data?.error ?? (
      response.status >= 500 ? 'Impossible de joindre le serveur. Réessaie dans un instant.' : 'Réponse inattendue du serveur.'
    ))
  }
  return data
}

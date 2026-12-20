// Ajoute des données de démonstration en passant par l'API (le serveur doit tourner).
// Usage : npm run seed:demo   (API_URL=http://127.0.0.1:43187 par défaut)
// Le script peut être relancé : les doublons sont ignorés.

const API = (process.env.API_URL || 'http://127.0.0.1:43187').replace(/\/$/, '')

const buildings = ['A', 'B', 'C', 'D']

const users = [
  ['Alice Martin', 'student'], ['Bruno Leroy', 'teacher'],
  ['Camille Dubois', 'student'], ['Hugo Bernard', 'student'],
  ['Inès Moreau', 'student'], ['Lucas Petit', 'student'],
  ['Léa Fontaine', 'student'], ['Yanis Haddad', 'student'],
  ['Sarah Benali', 'student'], ['Thomas Girard', 'student'],
  ['Manon Lefèvre', 'student'], ['Nathan Rousseau', 'student'],
  ['Chloé Garnier', 'student'], ['Mehdi Ouali', 'student'],
  ['Julie Mercier', 'teacher'], ['Karim Belkacem', 'teacher'],
  ['Sophie Laurent', 'teacher'], ['Antoine Perrin', 'teacher'],
  ['Claire Vasseur', 'admin'], ['Marc Delaunay', 'admin']
]

const rooms = [
  ['A101', 'A', 30, ['projector'], true],
  ['A102', 'A', 24, ['whiteboard'], true],
  ['A201', 'A', 40, ['projector', 'whiteboard'], true],
  ['A202', 'A', 12, ['screen', 'videoconference'], true],
  ['B101', 'B', 80, ['projector', 'microphone'], true],
  ['B201', 'B', 50, ['projector', 'whiteboard'], true],
  ['B202', 'B', 35, ['computers', 'projector'], true],
  ['B301', 'B', 20, ['computers'], false],
  ['C101', 'C', 150, ['projector', 'microphone', 'recording'], true],
  ['C102', 'C', 16, ['whiteboard', 'screen'], true],
  ['C201', 'C', 30, ['computers', 'projector'], true],
  ['D101', 'D', 10, ['screen'], true],
  ['D102', 'D', 8, ['whiteboard'], true],
  ['D201', 'D', 60, ['projector', 'whiteboard', 'microphone'], true]
]

// Créneaux heure de Paris (UTC+1 en hiver) : jour (AAAA-MM-JJ), début, fin, salle, utilisateur
const bookings = [
  ['2026-12-21', '09:00', '11:00', 'A101', 'Julie Mercier'],
  ['2026-12-21', '14:00', '16:00', 'B202', 'Camille Dubois'],
  ['2026-12-22', '10:00', '12:00', 'C101', 'Karim Belkacem'],
  ['2026-12-22', '13:30', '15:00', 'A202', 'Hugo Bernard'],
  ['2026-12-23', '09:30', '11:30', 'D101', 'Inès Moreau'],
  ['2027-01-04', '08:30', '10:30', 'B101', 'Bruno Leroy'],
  ['2027-01-04', '10:45', '12:45', 'B101', 'Sophie Laurent'],
  ['2027-01-04', '14:00', '17:00', 'C201', 'Antoine Perrin'],
  ['2027-01-05', '09:00', '10:00', 'D102', 'Lucas Petit'],
  ['2027-01-05', '10:00', '12:00', 'A201', 'Julie Mercier'],
  ['2027-01-05', '13:30', '15:30', 'B202', 'Léa Fontaine'],
  ['2027-01-05', '16:00', '18:00', 'C102', 'Yanis Haddad'],
  ['2027-01-06', '08:30', '12:30', 'C101', 'Karim Belkacem'],
  ['2027-01-06', '14:00', '15:00', 'A202', 'Claire Vasseur'],
  ['2027-01-06', '15:30', '17:30', 'A102', 'Sarah Benali'],
  ['2027-01-07', '09:00', '11:00', 'D201', 'Bruno Leroy'],
  ['2027-01-07', '11:15', '12:45', 'D101', 'Thomas Girard'],
  ['2027-01-07', '14:00', '16:00', 'B201', 'Sophie Laurent'],
  ['2027-01-08', '09:00', '12:00', 'C201', 'Antoine Perrin'],
  ['2027-01-08', '13:00', '14:00', 'A202', 'Marc Delaunay'],
  ['2027-01-08', '14:30', '16:30', 'C102', 'Manon Lefèvre'],
  ['2027-01-11', '08:30', '10:30', 'A101', 'Julie Mercier'],
  ['2027-01-11', '10:30', '12:30', 'B101', 'Karim Belkacem'],
  ['2027-01-11', '14:00', '16:00', 'D102', 'Nathan Rousseau'],
  ['2027-01-12', '09:00', '11:00', 'A201', 'Bruno Leroy'],
  ['2027-01-12', '13:30', '15:30', 'B202', 'Chloé Garnier'],
  ['2027-01-12', '16:00', '17:00', 'D101', 'Mehdi Ouali'],
  ['2027-01-13', '10:00', '12:00', 'C101', 'Sophie Laurent'],
  ['2027-01-13', '14:00', '18:00', 'D201', 'Claire Vasseur'],
  ['2027-01-14', '09:00', '10:30', 'C102', 'Camille Dubois'],
  ['2027-01-14', '11:00', '13:00', 'B201', 'Antoine Perrin'],
  ['2027-01-14', '14:00', '16:00', 'A102', 'Hugo Bernard'],
  ['2027-01-15', '09:00', '12:00', 'C201', 'Julie Mercier'],
  ['2027-01-15', '13:30', '15:00', 'A202', 'Léa Fontaine'],
  ['2027-01-18', '08:30', '10:30', 'B101', 'Karim Belkacem'],
  ['2027-01-18', '14:00', '16:00', 'A201', 'Inès Moreau'],
  ['2027-01-19', '10:00', '12:00', 'D201', 'Bruno Leroy'],
  ['2027-01-19', '15:00', '17:00', 'C102', 'Yanis Haddad'],
  ['2027-01-20', '09:00', '11:00', 'C101', 'Sophie Laurent'],
  ['2027-01-21', '14:00', '17:00', 'B202', 'Antoine Perrin']
]

const toIso = (day, time) => new Date(`${day}T${time}:00+01:00`).toISOString()
const emailOf = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/\s+/g, '.') + '@campus.fr'

async function call (method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  })
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  return { status: res.status, data }
}

async function list (path) {
  const { status, data } = await call('GET', path)
  if (status !== 200) throw new Error(`GET ${path} -> ${status}`)
  return data
}

try {
  await list('/api/rooms')
} catch {
  console.error(`L'API ne répond pas sur ${API}. Lancez d'abord "npm run dev" dans un autre terminal.`)
  process.exit(1)
}

const count = { buildings: 0, users: 0, rooms: 0, bookings: 0, skipped: 0 }

const existingBuildings = new Set((await list('/api/buildings')).map(b => b.name))
for (const name of buildings) {
  if (existingBuildings.has(name)) continue
  const { status } = await call('POST', '/api/buildings', { name })
  if (status === 201) count.buildings++
}

const existingEmails = new Set((await list('/api/users')).map(u => u.email))
for (const [name, role] of users) {
  const email = emailOf(name)
  if (existingEmails.has(email)) continue
  const { status } = await call('POST', '/api/users', { name, email, role })
  if (status === 201) count.users++
}

const existingRooms = new Set((await list('/api/rooms')).map(r => r.name))
for (const [name, building, capacity, equipment, available] of rooms) {
  if (existingRooms.has(name)) continue
  const { status } = await call('POST', '/api/rooms', {
    name, building: 'Building ' + building, capacity, equipment, available
  })
  if (status === 201) count.rooms++
}

const roomId = new Map((await list('/api/rooms')).map(r => [r.name, r.id]))
const userId = new Map((await list('/api/users')).map(u => [u.name, u.id]))
for (const [day, start, end, room, user] of bookings) {
  if (!roomId.has(room) || !userId.has(user)) { count.skipped++; continue }
  const { status } = await call('POST', '/api/bookings', {
    roomId: roomId.get(room),
    userId: userId.get(user),
    startTime: toIso(day, start),
    endTime: toIso(day, end)
  })
  if (status === 201) count.bookings++
  else count.skipped++
}

console.log(`Ajoutés : ${count.buildings} bâtiment(s), ${count.users} utilisateur(s), ` +
  `${count.rooms} salle(s), ${count.bookings} réservation(s). Ignorés : ${count.skipped} créneau(x) déjà pris.`)

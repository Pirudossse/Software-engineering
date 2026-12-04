import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import mongoose from 'mongoose'
import app from '../src/app.js'
import { connectToDb } from '../src/db/mongo.js'
import Booking from '../src/models/booking.model.js'
import Room from '../src/models/room.model.js'

const demoRoomName = `LAB7-${randomUUID()}`
let server
let demoBooking

try {
  await connectToDb()
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const url = `http://127.0.0.1:${server.address().port}`
  console.log(`Serveur de démonstration disponible sur ${url}`)

  async function check (method, path, status, body) {
    const response = await fetch(url + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    assert.equal(response.status, status, `${method} ${path}`)
    console.log(`${method} ${path} -> ${response.status}`)
    if (status !== 204) return response.json()
  }

  await check('GET', '/health', 200)
  const buildings = await check('GET', '/api/buildings', 200)
  const campusBuildings = buildings.filter(building => ['A', 'B', 'C'].includes(building.name))
  assert.equal(campusBuildings.length, 3)
  console.log('Bâtiments Atlas :', campusBuildings.map(building => building.name).join(', '))

  const rooms = await check('GET', '/api/rooms', 200)
  const campusRooms = rooms.filter(room => ['A101', 'B201'].includes(room.name))
  assert.equal(campusRooms.length, 2)
  console.log('Salles Atlas :', campusRooms.map(room => room.name).join(', '))

  const users = await check('GET', '/api/users', 200)
  console.log('Nombre d’utilisateurs retournés :', users.length)
  await check('GET', '/api/bookings', 200)

  const room = await check('POST', '/api/rooms', 201, {
    name: demoRoomName, building: 'Building A', capacity: 2
  })
  assert.ok(await Room.exists({ id: room.id, name: demoRoomName }))
  const updatedRoom = await check('PUT', `/api/rooms/${room.id}`, 200, { capacity: 3 })
  assert.equal(updatedRoom.capacity, 3)

  const start = new Date(Date.now() + 86400000)
  const end = new Date(start.getTime() + 3600000)
  demoBooking = {
    userId: users[0]?.id ?? 1,
    roomId: room.id,
    startTime: start.toISOString(),
    endTime: end.toISOString()
  }
  const booking = await check('POST', '/api/bookings', 201, demoBooking)
  assert.ok(await Booking.exists({ id: booking.id, ...demoBooking }))
  const conflict = await check('POST', '/api/bookings', 409, demoBooking)
  assert.equal(conflict.error, 'Room already booked for this time')
  console.log('Chevauchement refusé :', conflict.error)
  await check('DELETE', `/api/bookings/${booking.id}`, 204)
  await check('DELETE', `/api/rooms/${room.id}`, 204)
  assert.equal(await Booking.exists({ id: booking.id }), null)
  assert.equal(await Room.exists({ id: room.id }), null)
  console.log('Salle et réservation de démonstration retirées d’Atlas.')
} finally {
  server?.close()
  try {
    if (mongoose.connection.readyState === 1) {
      if (demoBooking) await Booking.deleteOne(demoBooking)
      await Room.deleteOne({ name: demoRoomName })
    }
  } finally {
    await mongoose.disconnect()
  }
}

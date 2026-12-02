import Room from '../models/room.model.js'
import { nextSequence } from '../models/campusSequence.model.js'
import { roomFields, validateRoom } from '../utils/roomValidation.js'

function roomJson ({ id, name, building, capacity, equipment, available }) {
  return { id, name, building, capacity, equipment, available }
}

export async function listRooms (_req, res) {
  const rooms = await Room.find().sort('id')
  res.json(rooms.map(roomJson))
}

export async function getRoom (req, res) {
  const room = await Room.findOne().withId(Number(req.params.id))
  if (!room) return res.status(404).json({ error: 'Room not found' })
  res.json(roomJson(room))
}

export async function createRoom (req, res) {
  const fields = roomFields(req.body ?? {})
  const error = validateRoom(fields, true)
  if (error) return res.status(400).json({ error })

  const id = await nextSequence('room')
  const room = await Room.create({ ...fields, id })
  res.status(201).json(roomJson(room))
}

export async function updateRoom (req, res) {
  const fields = roomFields(req.body ?? {})
  const room = await Room.findOne().withId(Number(req.params.id))
  if (!room) return res.status(404).json({ error: 'Room not found' })

  const error = validateRoom(fields)
  if (error) return res.status(400).json({ error })

  const updated = await Room.findOneAndUpdate(
    { id: room.id }, { $set: fields }, { returnDocument: 'after', runValidators: true }
  )
  if (!updated) return res.status(404).json({ error: 'Room not found' })
  res.json(roomJson(updated))
}

export async function deleteRoom (req, res) {
  const { deletedCount } = await Room.deleteOne().withId(Number(req.params.id))
  if (!deletedCount) return res.status(404).json({ error: 'Room not found' })
  res.status(204).end()
}

import mongoose from 'mongoose'
import { initializeSequence } from './campusSequence.model.js'

const roomSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, immutable: true },
  name: { type: String, required: true, trim: true },
  building: { type: String, required: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
  equipment: { type: [String], default: [] },
  available: { type: Boolean, default: true }
}, { timestamps: true })

roomSchema.query.withId = function (id) {
  return this.where({ id: Number.isSafeInteger(id) ? id : null })
}

const Room = mongoose.model('Room', roomSchema)

export async function initializeRooms () {
  await Room.init()
  const latest = await Room.findOne().sort('-id').select('id').lean()
  // Keep the first two IDs available for the original demo rooms.
  await initializeSequence('room', Math.max(2, latest?.id ?? 0))
}

export default Room

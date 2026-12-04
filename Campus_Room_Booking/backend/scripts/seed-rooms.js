import mongoose from 'mongoose'
import { connectToDb } from '../src/db/mongo.js'
import Room from '../src/models/room.model.js'

const initialRooms = [
  { id: 1, name: 'A101', building: 'Building A', capacity: 30, equipment: ['projector'], available: true },
  { id: 2, name: 'B201', building: 'Building B', capacity: 50, equipment: ['projector', 'whiteboard'], available: true }
]

try {
  await connectToDb()
  for (const room of initialRooms) {
    // Preserve all fields of any room already occupying this ID.
    const now = new Date()
    await Room.collection.updateOne(
      { id: room.id },
      { $setOnInsert: { ...room, createdAt: now, updatedAt: now } },
      { upsert: true }
    )
  }
  console.log('Room seed complete')
} finally {
  await mongoose.disconnect()
}

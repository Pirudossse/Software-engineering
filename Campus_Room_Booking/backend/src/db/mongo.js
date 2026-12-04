import mongoose from 'mongoose'
import Building from '../models/building.model.js'
import User from '../models/user.model.js'
import { initializeRooms } from '../models/room.model.js'
import { initializeBookings } from '../models/booking.model.js'

export async function connectToDb (uri = process.env.MONGO_URI) {
  if (!uri) throw new Error('MONGO_URI is required in .env')

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
  await Building.init()
  await User.init()
  await initializeRooms()
  await initializeBookings()
  console.log('Connected to MongoDB:', mongoose.connection.name)
}

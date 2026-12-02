import mongoose from 'mongoose'
import { initializeSequence, lockSequence } from './campusSequence.model.js'

const bookingSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, immutable: true },
  userId: { type: Number, required: true },
  roomId: { type: Number, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true }
}, { timestamps: true })

bookingSchema.index({ roomId: 1, startsAt: 1, endsAt: 1 })

bookingSchema.pre('validate', function () {
  this.startsAt = new Date(this.startTime)
  this.endsAt = new Date(this.endTime)
})

bookingSchema.query.overlapping = function (booking, id) {
  return this.where({
    id: { $ne: id },
    roomId: booking.roomId,
    startsAt: { $lt: new Date(booking.endTime) },
    endsAt: { $gt: new Date(booking.startTime) }
  })
}

const Booking = mongoose.model('Booking', bookingSchema)

export async function initializeBookings () {
  await Booking.init()
  const latest = await Booking.findOne().sort('-id').select('id').lean()
  await initializeSequence('booking', latest?.id ?? 0)
}

export function changeBooking (action) {
  return mongoose.connection.transaction(async session => {
    // All booking writes contend on this document. MongoDB retries write
    // conflicts, so a second request checks availability after the winner.
    await lockSequence('booking', session)
    return action(session)
  })
}

export default Booking

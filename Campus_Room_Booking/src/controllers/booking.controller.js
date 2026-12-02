import Booking, { changeBooking } from '../models/booking.model.js'
import { nextSequence } from '../models/campusSequence.model.js'
import { validateBooking } from '../utils/bookingValidation.js'

const bookingFields = ['userId', 'roomId', 'startTime', 'endTime']

function bookingJson ({ id, userId, roomId, startTime, endTime }) {
  return { id, userId, roomId, startTime, endTime }
}

function readFields (body = {}) {
  return Object.fromEntries(bookingFields.filter(field => Object.hasOwn(body, field))
    .map(field => [field, body[field]]))
}

function bookingId (req) {
  const id = Number(req.params.id)
  return Number.isSafeInteger(id) ? id : null
}

async function checkBooking (booking, session, id) {
  const error = validateBooking(booking)
  if (error) return { status: 400, error }

  const conflict = await Booking.findOne().overlapping(booking, id).session(session)
  if (conflict) return { status: 409, error: 'Room already booked for this time' }
  return null
}

export async function listBookings (_req, res) {
  const bookings = await Booking.find().sort('id')
  res.json(bookings.map(bookingJson))
}

export async function getBooking (req, res) {
  const booking = await Booking.findOne({ id: bookingId(req) })
  if (!booking) return res.status(404).json({ error: 'Booking not found' })
  res.json(bookingJson(booking))
}

export async function createBooking (req, res) {
  const fields = readFields(req.body ?? {})
  const result = await changeBooking(async session => {
    const invalid = await checkBooking(fields, session, null)
    if (invalid) return invalid

    const id = await nextSequence('booking', session)
    const [booking] = await Booking.create([{ ...fields, id }], { session })
    return { status: 201, booking }
  })
  if (result.error) return res.status(result.status).json({ error: result.error })
  res.status(result.status).json(bookingJson(result.booking))
}

export async function updateBooking (req, res) {
  const id = bookingId(req)
  const fields = readFields(req.body ?? {})
  const result = await changeBooking(async session => {
    const booking = await Booking.findOne({ id }).session(session)
    if (!booking) return { status: 404, error: 'Booking not found' }

    const invalid = await checkBooking({ ...bookingJson(booking), ...fields }, session, id)
    if (invalid) return invalid

    booking.set(fields)
    await booking.save({ session })
    return { status: 200, booking }
  })
  if (result.error) return res.status(result.status).json({ error: result.error })
  res.status(result.status).json(bookingJson(result.booking))
}

export async function deleteBooking (req, res) {
  const { deletedCount } = await changeBooking(session => Booking.deleteOne({ id: bookingId(req) }).session(session))
  if (!deletedCount) return res.status(404).json({ error: 'Booking not found' })
  res.status(204).end()
}

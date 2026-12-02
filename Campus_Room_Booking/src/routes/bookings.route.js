import { Router } from 'express'
import { listBookings, getBooking, createBooking, updateBooking, deleteBooking } from '../controllers/booking.controller.js'

const router = Router()

router.get('/api/bookings', listBookings)
router.get('/api/bookings/:id', getBooking)
router.post('/api/bookings', createBooking)
router.put('/api/bookings/:id', updateBooking)
router.delete('/api/bookings/:id', deleteBooking)

export default router

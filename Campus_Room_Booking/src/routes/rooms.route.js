import { Router } from 'express'
import { listRooms, getRoom, createRoom, updateRoom, deleteRoom } from '../controllers/room.controller.js'

const router = Router()

router.get('/api/rooms', listRooms)
router.get('/api/rooms/:id', getRoom)
router.post('/api/rooms', createRoom)
router.put('/api/rooms/:id', updateRoom)
router.delete('/api/rooms/:id', deleteRoom)

export default router

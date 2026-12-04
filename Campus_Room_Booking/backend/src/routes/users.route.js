import express from 'express'
import { listUsers, getUser, createUser, updateUser, deleteUser } from '../controllers/user.controller.js'

const router = express.Router()

router.get('/api/users', listUsers)
router.get('/api/users/:id', getUser)
router.post('/api/users', createUser)
router.put('/api/users/:id', updateUser)
router.delete('/api/users/:id', deleteUser)

export default router

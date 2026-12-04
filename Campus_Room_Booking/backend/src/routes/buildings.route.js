import express from 'express'
import { listBuildings, createBuilding, updateBuilding, deleteBuilding } from '../controllers/building.controller.js'

const router = express.Router()

router.get('/api/buildings', listBuildings)
router.post('/api/buildings', createBuilding)
router.put('/api/buildings/:id', updateBuilding)
router.delete('/api/buildings/:id', deleteBuilding)

export default router

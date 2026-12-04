import Building, { campusName } from '../models/building.model.js'
import { isValidBuildingName } from '../utils/buildingValidation.js'

function buildingJson ({ id, name, campus }) {
  return { id, name, campus }
}

export async function listBuildings (_req, res) {
  const buildings = await Building.find().byCampus(campusName).sort('id')
  res.json(buildings.map(buildingJson))
}

export async function createBuilding (req, res) {
  const { name } = req.body ?? {}
  if (!isValidBuildingName(name)) {
    return res.status(400).json({ error: 'Building name is required' })
  }

  try {
    const building = await Building.createWithId(name)
    return res.status(201).json(buildingJson(building))
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Building already exists' })
    }
    throw error
  }
}

export async function updateBuilding (req, res) {
  const id = Number(req.params.id)
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(404).json({ error: 'Building not found' })
  }

  const building = await Building.findOne({ id }).byCampus(campusName)
  if (!building) {
    return res.status(404).json({ error: 'Building not found' })
  }

  const { name } = req.body ?? {}
  if (!isValidBuildingName(name)) {
    return res.status(400).json({ error: 'Building name is required' })
  }

  building.name = name
  try {
    await building.save()
    return res.json(buildingJson(building))
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Building already exists' })
    }
    if (error.name === 'DocumentNotFoundError') {
      return res.status(404).json({ error: 'Building not found' })
    }
    throw error
  }
}

export async function deleteBuilding (req, res) {
  const id = Number(req.params.id)
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(404).json({ error: 'Building not found' })
  }

  const { deletedCount } = await Building.deleteOne({ id }).byCampus(campusName)
  if (!deletedCount) {
    return res.status(404).json({ error: 'Building not found' })
  }

  return res.status(204).send()
}

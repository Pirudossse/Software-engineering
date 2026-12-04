import User from '../models/user.model.js'
import { isValidRole, userValidationError } from '../utils/userValidation.js'

const NOT_FOUND = { error: 'User not found' }
const EMAIL_TAKEN = { error: 'Email already in use' }

function userJson ({ id, name, email, role }) {
  return { id, name, email, role }
}

function parseId (value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export async function listUsers (req, res) {
  const { role } = req.query
  if (role !== undefined && !isValidRole(role)) {
    return res.status(400).json({ error: 'Invalid role' })
  }
  const users = await User.find().byRole(role).sort('id')
  res.json(users.map(userJson))
}

export async function getUser (req, res) {
  const id = parseId(req.params.id)
  const user = id && await User.findOne({ id })
  if (!user) return res.status(404).json(NOT_FOUND)
  res.json(userJson(user))
}

export async function createUser (req, res) {
  const body = req.body ?? {}
  const error = userValidationError(body)
  if (error) return res.status(400).json({ error })

  try {
    const user = await User.createWithId(body)
    return res.status(201).json(userJson(user))
  } catch (err) {
    if (err.code === 11000) return res.status(409).json(EMAIL_TAKEN)
    throw err
  }
}

export async function updateUser (req, res) {
  const id = parseId(req.params.id)
  const user = id && await User.findOne({ id })
  if (!user) return res.status(404).json(NOT_FOUND)

  const body = req.body ?? {}
  const error = userValidationError(body, { partial: true })
  if (error) return res.status(400).json({ error })

  // Only these fields can change; the id never does.
  for (const field of ['name', 'email', 'role']) {
    if (body[field] !== undefined) user[field] = body[field]
  }
  try {
    await user.save()
    return res.json(userJson(user))
  } catch (err) {
    if (err.code === 11000) return res.status(409).json(EMAIL_TAKEN)
    throw err
  }
}

export async function deleteUser (req, res) {
  const id = parseId(req.params.id)
  const { deletedCount } = id ? await User.deleteOne({ id }) : { deletedCount: 0 }
  if (!deletedCount) return res.status(404).json(NOT_FOUND)
  res.status(204).send()
}

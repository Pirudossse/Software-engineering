import mongoose from 'mongoose'
import { USER_ROLES } from '../utils/userValidation.js'

const counterSchema = new mongoose.Schema({
  _id: String,
  value: Number
}, { versionKey: false })

const UserCounter = mongoose.model('UserCounter', counterSchema)

const userSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, immutable: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, required: true, enum: USER_ROLES }
}, { timestamps: true })

// Middleware: normalize before validation, so the unique index on email ignores case
userSchema.pre('validate', function () {
  if (typeof this.name === 'string') this.name = this.name.trim()
  if (typeof this.email === 'string') this.email = this.email.trim().toLowerCase()
})

// Query helper: User.find().byRole('teacher'); no role keeps every user
userSchema.query.byRole = function (role) {
  return role ? this.where({ role }) : this
}

userSchema.static('createWithId', async function ({ name, email, role }) {
  const counter = await UserCounter.findOneAndUpdate(
    { _id: 'user' },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' }
  )
  return this.create({ id: counter.value, name, email, role })
})

export default mongoose.model('User', userSchema)

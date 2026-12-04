import mongoose from 'mongoose'
import { connectToDb } from '../src/db/mongo.js'
import User from '../src/models/user.model.js'

const initialUsers = [
  { name: 'Alice Martin', email: 'alice.martin@campus.fr', role: 'student' },
  { name: 'Bruno Leroy', email: 'bruno.leroy@campus.fr', role: 'teacher' }
]

try {
  await connectToDb()
  for (const user of initialUsers) {
    if (await User.exists({ email: user.email })) continue
    await User.createWithId(user)
  }
  console.log('Campus du Parc: users Alice Martin and Bruno Leroy are available')
} finally {
  await mongoose.disconnect()
}

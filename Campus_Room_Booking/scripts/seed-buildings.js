import mongoose from 'mongoose'
import { connectToDb } from '../src/db/mongo.js'
import Building, { campusName } from '../src/models/building.model.js'

try {
  await connectToDb()
  for (const name of ['A', 'B', 'C']) {
    if (await Building.exists({ campus: campusName, name })) continue
    await Building.createWithId(name)
  }
  console.log('Campus du Parc: buildings A, B and C are available')
} finally {
  await mongoose.disconnect()
}

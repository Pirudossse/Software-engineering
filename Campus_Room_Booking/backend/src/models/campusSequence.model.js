import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  _id: String,
  value: Number,
  revision: Number
}, { versionKey: false })

const CampusSequence = mongoose.model('CampusSequence', schema)

export async function initializeSequence (key, minimum = 0) {
  await CampusSequence.updateOne({ _id: key }, { $max: { value: minimum } }, { upsert: true })
}

export async function nextSequence (key, session) {
  const counter = await CampusSequence.findOneAndUpdate(
    { _id: key },
    { $inc: { value: 1 } },
    { session, returnDocument: 'after' }
  )
  return counter.value
}

export async function lockSequence (key, session) {
  await CampusSequence.updateOne({ _id: key }, { $inc: { revision: 1 } }, { session })
}

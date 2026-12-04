import mongoose from 'mongoose'

export const campusName = 'Campus du Parc'

const counterSchema = new mongoose.Schema({
  _id: String,
  value: Number
}, { versionKey: false })

const BuildingCounter = mongoose.model('BuildingCounter', counterSchema)

const buildingSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, immutable: true },
  name: { type: String, required: true },
  campus: { type: String, required: true, default: campusName, immutable: true }
}, { timestamps: true })

buildingSchema.index({ campus: 1, name: 1 }, { unique: true })

buildingSchema.pre('validate', function () {
  if (typeof this.name === 'string') this.name = this.name.trim().toUpperCase()
})

buildingSchema.query.byCampus = function (campus) {
  return this.where({ campus })
}

buildingSchema.static('createWithId', async function (name) {
  const counter = await BuildingCounter.findOneAndUpdate(
    { _id: 'building' },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' }
  )
  return this.create({ id: counter.value, name })
})

export default mongoose.model('Building', buildingSchema)

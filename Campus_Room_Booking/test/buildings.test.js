import request from 'supertest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest'
import app from '../src/app.js'
import { connectToDb } from '../src/db/mongo.js'
import Building, { campusName } from '../src/models/building.model.js'

const initialBuildings = ['A', 'B', 'C'].map((name, index) => ({ id: index + 1, name, campus: campusName }))
let mongo

beforeAll(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: 'campus_buildings_test' } })
  await connectToDb(mongo.getUri('campus_buildings_test'))
}, 120000)

beforeEach(async () => {
  await Building.deleteMany({})
  await mongoose.model('BuildingCounter').deleteMany({})
  for (const { name } of initialBuildings) await Building.createWithId(name)
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongo?.stop()
})

function storedBuildings () {
  return Building.find().sort('id').select('id name campus -_id').lean()
}

describe('Buildings API', () => {
  it('updates the name while preserving ID and campus', async () => {
    const res = await request(app).put('/api/buildings/1')
      .send({ name: ' d ', id: 99, campus: 'Other' })
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ id: 1, name: 'D', campus: 'Campus du Parc' })
    const list = await request(app).get('/api/buildings')
    expect(list.body).toContainEqual(res.body)
    expect(list.body).toHaveLength(3)
  })

  it('allows keeping the same normalized name', async () => {
    const res = await request(app).put('/api/buildings/1').send({ name: ' a ' })
    expect(res.status).toBe(200)
    expect(await storedBuildings()).toEqual(initialBuildings)
  })

  it.each([{}, { name: '' }, { name: ' ' }, { name: 12 }, { name: null }])(
    'rejects invalid update %j', async body => {
      const res = await request(app).put('/api/buildings/1').send(body)
      expect(res.status).toBe(400)
      expect(await storedBuildings()).toEqual(initialBuildings)
    }
  )

  it('rejects an update without a body', async () => {
    expect((await request(app).put('/api/buildings/1')).status).toBe(400)
    expect(await storedBuildings()).toEqual(initialBuildings)
  })

  it('rejects a duplicate name during update', async () => {
    const res = await request(app).put('/api/buildings/1').send({ name: ' b ' })
    expect(res.status).toBe(409)
    expect(await storedBuildings()).toEqual(initialBuildings)
  })

  it.each(['999', 'abc', '1.5'])('returns 404 for unknown ID %s', async id => {
    expect((await request(app).put(`/api/buildings/${id}`).send({ name: 'D' })).status).toBe(404)
    expect((await request(app).delete(`/api/buildings/${id}`)).status).toBe(404)
    expect(await storedBuildings()).toEqual(initialBuildings)
  })

  it('deletes a building and keeps creation IDs unique', async () => {
    const deleted = await request(app).delete('/api/buildings/2')
    expect(deleted.status).toBe(204)
    expect(deleted.text).toBe('')
    const list = await request(app).get('/api/buildings')
    expect(list.body.map(building => building.id)).toEqual([1, 3])
    expect((await request(app).delete('/api/buildings/2')).status).toBe(404)
    const created = await request(app).post('/api/buildings').send({ name: 'D' })
    expect(created.status).toBe(201)
    expect(created.body.id).toBe(4)
  })

  it('can create a building after deleting all buildings', async () => {
    for (const building of initialBuildings) {
      expect((await request(app).delete(`/api/buildings/${building.id}`)).status).toBe(204)
    }
    const created = await request(app).post('/api/buildings').send({ name: 'D' })
    expect(created.status).toBe(201)
    expect(created.body.id).toBe(4)
  })

  it('returns buildings A, B and C as JSON', async () => {
    const res = await request(app).get('/api/buildings')

    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('application/json')
    expect(res.body).toEqual([
      { id: 1, name: 'A', campus: 'Campus du Parc' },
      { id: 2, name: 'B', campus: 'Campus du Parc' },
      { id: 3, name: 'C', campus: 'Campus du Parc' }
    ])
  })

  it('normalizes a new name and makes the building available in GET', async () => {
    const created = await request(app)
      .post('/api/buildings')
      .send({ name: ' d ', id: 99, campus: 'Other campus' })

    expect(created.status).toBe(201)
    expect(created.body).toEqual({ id: 4, name: 'D', campus: 'Campus du Parc' })

    const list = await request(app).get('/api/buildings')
    expect(list.body).toHaveLength(4)
    expect(list.body).toContainEqual(created.body)
  })

  it('assigns distinct IDs to successive creations', async () => {
    const first = await request(app).post('/api/buildings').send({ name: 'D' })
    const second = await request(app).post('/api/buildings').send({ name: 'E' })

    expect(first.status).toBe(201)
    expect(second.status).toBe(201)
    expect(first.body.id).toBe(4)
    expect(second.body.id).toBe(5)
  })

  it.each([{}, { name: '' }, { name: '   ' }, { name: 123 }, { name: null }, { name: [] }])(
    'rejects invalid input %j without changing the list', async body => {
      const res = await request(app).post('/api/buildings').send(body)

      expect(res.status).toBe(400)
      expect(res.body.error).toBe('Building name is required')
      expect(await storedBuildings()).toEqual(initialBuildings)
    }
  )

  it('rejects a request without a body', async () => {
    const res = await request(app).post('/api/buildings')
    expect(res.status).toBe(400)
    expect(await storedBuildings()).toEqual(initialBuildings)
  })

  it.each(['A', ' a '])('rejects duplicate name %s', async name => {
    const res = await request(app).post('/api/buildings').send({ name })

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Building already exists')
    expect(await storedBuildings()).toEqual(initialBuildings)
  })
})

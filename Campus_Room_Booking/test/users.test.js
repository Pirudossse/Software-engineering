/**
 * Integration tests for CRUD /api/users (SCRUM-17): Express route, controller,
 * Mongoose model and a temporary MongoDB server (no Atlas credentials needed).
 */
import request from 'supertest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest'
import app from '../src/app.js'
import { connectToDb } from '../src/db/mongo.js'
import User from '../src/models/user.model.js'

const alice = { id: 1, name: 'Alice Martin', email: 'alice.martin@campus.fr', role: 'student' }
const bruno = { id: 2, name: 'Bruno Leroy', email: 'bruno.leroy@campus.fr', role: 'teacher' }
let mongo

beforeAll(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: 'campus_users_test' } })
  await connectToDb(mongo.getUri('campus_users_test'))
}, 120000)

beforeEach(async () => {
  await User.deleteMany({})
  await mongoose.model('UserCounter').deleteMany({})
  for (const { name, email, role } of [alice, bruno]) await User.createWithId({ name, email, role })
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongo?.stop()
})

function storedUsers () {
  return User.find().sort('id').select('id name email role -_id').lean()
}

function createUser (body) {
  return request(app).post('/api/users').send(body)
}

describe('Users API', () => {
  describe('GET', () => {
    it('GET /api/users returns the users stored in MongoDB, sorted by id', async () => {
      const res = await request(app).get('/api/users')
      expect(res.status).toBe(200)
      expect(res.headers['content-type']).toContain('application/json')
      expect(res.body).toEqual([alice, bruno])
    })

    it('GET /api/users?role=teacher only returns teachers (query helper)', async () => {
      const res = await request(app).get('/api/users?role=teacher')
      expect(res.status).toBe(200)
      expect(res.body).toEqual([bruno])
    })

    it('GET /api/users?role=superhero returns 400', async () => {
      const res = await request(app).get('/api/users?role=superhero')
      expect(res.status).toBe(400)
      expect(res.body).toEqual({ error: 'Invalid role' })
    })

    it('GET /api/users/:id returns one user', async () => {
      const res = await request(app).get('/api/users/1')
      expect(res.status).toBe(200)
      expect(res.body).toEqual(alice)
    })

    it.each(['999', 'abc', '1.5', '0'])('GET /api/users/%s returns 404', async id => {
      const res = await request(app).get(`/api/users/${id}`)
      expect(res.status).toBe(404)
      expect(res.body).toEqual({ error: 'User not found' })
    })
  })

  describe('POST', () => {
    it('creates a user, stores it in MongoDB and returns it in the list', async () => {
      const res = await createUser({ name: '  Clara Dupont ', email: 'Clara.Dupont@Campus.fr', role: 'admin', id: 99 })
      expect(res.status).toBe(201)
      // middleware: name trimmed, email lower-cased; the id comes from the counter
      expect(res.body).toEqual({ id: 3, name: 'Clara Dupont', email: 'clara.dupont@campus.fr', role: 'admin' })
      expect(await storedUsers()).toEqual([alice, bruno, res.body])
    })

    it.each([undefined, {}, { name: 'No email' }, { name: 'X', email: 'x@campus.fr', role: '' }])(
      'returns 400 when a field is missing (%j)', async body => {
        const res = await createUser(body)
        expect(res.status).toBe(400)
        expect(res.body).toEqual({ error: 'Missing required fields' })
        expect(await storedUsers()).toEqual([alice, bruno])
      }
    )

    it.each([
      [{ name: 42, email: 'x@campus.fr', role: 'student' }, 'Invalid name'],
      [{ name: 'X', email: 'not-an-email', role: 'student' }, 'Invalid email'],
      [{ name: 'X', email: 'x@campus.fr', role: 'superhero' }, 'Invalid role']
    ])('returns 400 for %j', async (body, message) => {
      const res = await createUser(body)
      expect(res.status).toBe(400)
      expect(res.body).toEqual({ error: message })
      expect(await storedUsers()).toEqual([alice, bruno])
    })

    it('returns 400 for a malformed JSON body', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Content-Type', 'application/json')
        .send('{"name": ')
      expect(res.status).toBe(400)
    })

    it.each(['alice.martin@campus.fr', 'ALICE.Martin@Campus.FR'])('returns 409 for the existing email %s', async email => {
      const res = await createUser({ name: 'Copy', email, role: 'student' })
      expect(res.status).toBe(409)
      expect(res.body).toEqual({ error: 'Email already in use' })
      expect(await storedUsers()).toEqual([alice, bruno])
    })
  })

  describe('PUT', () => {
    it('updates the given fields and keeps the others and the id', async () => {
      const res = await request(app).put('/api/users/1').send({ name: ' Alice M. ', role: 'admin', id: 12345 })
      expect(res.status).toBe(200)
      expect(res.body).toEqual({ ...alice, name: 'Alice M.', role: 'admin' })
      expect(await storedUsers()).toEqual([res.body, bruno])
    })

    it('changes the email (stored lower-cased)', async () => {
      const res = await request(app).put('/api/users/1').send({ email: 'Alice.New@Campus.fr' })
      expect(res.status).toBe(200)
      expect(res.body.email).toBe('alice.new@campus.fr')
    })

    it('accepts re-sending the same email in another case', async () => {
      const res = await request(app).put('/api/users/1').send({ email: 'ALICE.MARTIN@campus.fr' })
      expect(res.status).toBe(200)
      expect(await storedUsers()).toEqual([alice, bruno])
    })

    it('leaves the user unchanged when there is no body', async () => {
      const res = await request(app).put('/api/users/2')
      expect(res.status).toBe(200)
      expect(res.body).toEqual(bruno)
    })

    it.each(['999', 'abc'])('returns 404 for the unknown user %s', async id => {
      const res = await request(app).put(`/api/users/${id}`).send({ name: 'Ghost' })
      expect(res.status).toBe(404)
      expect(res.body).toEqual({ error: 'User not found' })
    })

    it.each([[{ role: 'superhero' }, 'Invalid role'], [{ name: '' }, 'Invalid name'], [{ email: 'nope' }, 'Invalid email']])(
      'returns 400 for %j and does not change the user', async (body, message) => {
        const res = await request(app).put('/api/users/1').send(body)
        expect(res.status).toBe(400)
        expect(res.body).toEqual({ error: message })
        expect(await storedUsers()).toEqual([alice, bruno])
      }
    )

    it('returns 409 when the email belongs to another user', async () => {
      const res = await request(app).put('/api/users/2').send({ email: 'Alice.Martin@campus.fr' })
      expect(res.status).toBe(409)
      expect(await storedUsers()).toEqual([alice, bruno])
    })
  })

  describe('DELETE', () => {
    it('deletes a user from MongoDB and never reuses its id', async () => {
      const res = await request(app).delete('/api/users/1')
      expect(res.status).toBe(204)
      expect(res.text).toBe('')
      expect(await storedUsers()).toEqual([bruno])
      expect((await request(app).get('/api/users/1')).status).toBe(404)

      const created = await createUser({ name: 'Clara', email: 'clara@campus.fr', role: 'student' })
      expect(created.body.id).toBe(3)
    })

    it.each(['999', 'abc', '-1'])('returns 404 for the unknown user %s', async id => {
      const res = await request(app).delete(`/api/users/${id}`)
      expect(res.status).toBe(404)
      expect(await storedUsers()).toEqual([alice, bruno])
    })
  })
})

import request from 'supertest'
import { it, expect } from 'vitest'
import app from '../src/app.js'

it.each(['/', '/api'])('returns the Campus du Parc welcome message at %s', async path => {
  const res = await request(app).get(path)
  expect(res.status).toBe(200)
  expect(res.body.message).toBe('Bienvenue sur l’API du Campus du Parc')
})

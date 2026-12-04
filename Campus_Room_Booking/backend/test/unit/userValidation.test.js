import { describe, expect, it } from 'vitest'
import { isValidEmail, isValidRole, isValidUserName, userValidationError } from '../../src/utils/userValidation.js'

describe('isValidUserName', () => {
  it.each(['Alice', '  Bruno  '])('accepts %j', name => {
    expect(isValidUserName(name)).toBe(true)
  })

  it.each([undefined, null, 42, [], '', '   '])('rejects %j', name => {
    expect(isValidUserName(name)).toBe(false)
  })
})

describe('isValidEmail', () => {
  it.each(['alice@campus.fr', 'A.Martin@Campus.FR'])('accepts %j', email => {
    expect(isValidEmail(email)).toBe(true)
  })

  it.each([undefined, null, 42, '', 'not-an-email', 'a@b', 'a b@campus.fr'])('rejects %j', email => {
    expect(isValidEmail(email)).toBe(false)
  })
})

describe('isValidRole', () => {
  it.each(['student', 'teacher', 'admin'])('accepts %j', role => {
    expect(isValidRole(role)).toBe(true)
  })

  it.each([undefined, 'Student', 'superhero', 1])('rejects %j', role => {
    expect(isValidRole(role)).toBe(false)
  })
})

describe('userValidationError', () => {
  const valid = { name: 'Alice', email: 'alice@campus.fr', role: 'student' }

  it('returns null for a complete valid user', () => {
    expect(userValidationError(valid)).toBeNull()
  })

  it.each([undefined, {}, { name: 'Alice' }, { ...valid, role: '' }])('reports missing fields for %j', data => {
    expect(userValidationError(data)).toBe('Missing required fields')
  })

  it.each([
    [{ ...valid, name: 42 }, 'Invalid name'],
    [{ ...valid, email: 'nope' }, 'Invalid email'],
    [{ ...valid, role: 'superhero' }, 'Invalid role']
  ])('reports the invalid field of %j', (data, message) => {
    expect(userValidationError(data)).toBe(message)
  })

  it('only checks the given fields in partial mode', () => {
    expect(userValidationError({}, { partial: true })).toBeNull()
    expect(userValidationError(undefined, { partial: true })).toBeNull()
    expect(userValidationError({ role: 'admin' }, { partial: true })).toBeNull()
    expect(userValidationError({ name: '' }, { partial: true })).toBe('Invalid name')
  })
})

import { describe, expect, it } from 'vitest'
import { validateBooking } from '../../src/utils/bookingValidation.js'
import { roomFields, validateRoom } from '../../src/utils/roomValidation.js'

describe('Campus input validation', () => {
  it('accepts a complete room and ignores client-supplied IDs', () => {
    const fields = roomFields({ id: 8, name: 'A101', building: 'Building A', capacity: 30 })
    expect(fields).not.toHaveProperty('id')
    expect(validateRoom(fields, true)).toBeNull()
  })

  it('requires all fields on creation and validates the optional fields', () => {
    expect(validateRoom({ capacity: 30 }, true)).toBe('Missing required fields')
    expect(validateRoom({ equipment: [42] })).toBe('Invalid room fields')
    expect(validateRoom({ available: false })).toBeNull()
  })

  it('compares booking times across offsets', () => {
    const booking = {
      userId: 1,
      roomId: 2,
      startTime: '2026-12-01T10:00:00+01:00',
      endTime: '2026-12-01T09:00:00Z'
    }

    expect(validateBooking(booking)).toBe('End time must be after start time')
    expect(validateBooking({ ...booking, endTime: '2026-12-01T10:00:00Z' })).toBeNull()
  })
})

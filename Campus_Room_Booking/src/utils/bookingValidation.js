export function validateBooking ({ userId, roomId, startTime, endTime }) {
  if (!Number.isSafeInteger(userId) || userId <= 0 ||
      !Number.isSafeInteger(roomId) || roomId <= 0) {
    return 'Invalid userId or roomId'
  }

  if (typeof startTime !== 'string' || typeof endTime !== 'string' ||
      !Number.isFinite(Date.parse(startTime)) || !Number.isFinite(Date.parse(endTime))) {
    return 'Invalid booking dates'
  }

  if (Date.parse(startTime) >= Date.parse(endTime)) {
    return 'End time must be after start time'
  }

  return null
}

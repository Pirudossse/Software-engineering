const fieldChecks = {
  name: value => typeof value === 'string' && value.trim().length > 0,
  building: value => typeof value === 'string' && value.trim().length > 0,
  capacity: value => Number.isSafeInteger(value) && value > 0,
  equipment: value => Array.isArray(value) && value.every(item => typeof item === 'string'),
  available: value => typeof value === 'boolean'
}

export function roomFields (body = {}) {
  return Object.fromEntries(Object.keys(fieldChecks)
    .filter(field => Object.hasOwn(body, field))
    .map(field => [field, body[field]]))
}

export function validateRoom (fields, required = false) {
  if (required && ['name', 'building', 'capacity'].some(field => fields[field] === undefined)) {
    return 'Missing required fields'
  }
  return Object.entries(fields).every(([field, value]) => fieldChecks[field](value))
    ? null
    : 'Invalid room fields'
}

export const USER_ROLES = ['student', 'teacher', 'admin']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidUserName (name) {
  return typeof name === 'string' && name.trim().length > 0
}

export function isValidEmail (email) {
  return typeof email === 'string' && EMAIL_RE.test(email)
}

export function isValidRole (role) {
  return USER_ROLES.includes(role)
}

/**
 * Returns the first error message for the given user data, or null when it is valid.
 * With { partial: true } (PUT), only the fields that are present are checked.
 */
export function userValidationError (data, { partial = false } = {}) {
  const { name, email, role } = data ?? {}
  if (!partial && (!name || !email || !role)) return 'Missing required fields'
  if (name !== undefined && !isValidUserName(name)) return 'Invalid name'
  if (email !== undefined && !isValidEmail(email)) return 'Invalid email'
  if (role !== undefined && !isValidRole(role)) return 'Invalid role'
  return null
}

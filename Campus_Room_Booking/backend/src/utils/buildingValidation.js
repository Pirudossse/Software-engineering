export function isValidBuildingName (name) {
  return typeof name === 'string' && name.trim().length > 0
}

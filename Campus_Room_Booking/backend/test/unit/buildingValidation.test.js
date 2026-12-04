import { describe, expect, it } from 'vitest'
import { isValidBuildingName } from '../../src/utils/buildingValidation.js'

describe('isValidBuildingName', () => {
  it.each(['A', '  a  '])('accepts a building name %j', name => {
    expect(isValidBuildingName(name)).toBe(true)
  })

  it.each([undefined, null, 123, [], '', '  '])('rejects invalid names %j', name => {
    expect(isValidBuildingName(name)).toBe(false)
  })
})

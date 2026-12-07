import { describe, expect, it } from 'vitest'
import { formatBuildLabel } from './build-info'

describe('formatBuildLabel', () => {
  it('shows the short commit sha when known', () => {
    expect(formatBuildLabel('3a3c402f9d1e8b7c6a5f4e3d2c1b0a9988776655')).toBe('Build 3a3c402')
  })

  it('shows dev when the commit is unknown', () => {
    expect(formatBuildLabel('')).toBe('Build dev')
    expect(formatBuildLabel('   ')).toBe('Build dev')
    expect(formatBuildLabel(undefined)).toBe('Build dev')
  })
})

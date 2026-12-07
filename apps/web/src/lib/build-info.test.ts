import { describe, expect, it } from 'vitest'
import { formatBuildLabel } from './build-info'

describe('formatBuildLabel', () => {
  it('shows the short commit sha when known', () => {
    expect(formatBuildLabel('51a31c2b4dd6bb1e0f')).toBe('Build 51a31c2')
  })
  it('shows dev when the commit is unknown', () => {
    expect(formatBuildLabel(undefined)).toBe('Build dev')
    expect(formatBuildLabel('')).toBe('Build dev')
    expect(formatBuildLabel('  ')).toBe('Build dev')
  })
})

import { describe, expect, it } from 'vitest'
import { formatBuildLabel } from './build-info'

describe('formatBuildLabel', () => {
  it('shows the short sha when the commit is known', () => {
    expect(formatBuildLabel('0123456789abcdef')).toBe('Build 0123456')
  })

  it('shows dev when the commit is unknown', () => {
    expect(formatBuildLabel('')).toBe('Build dev')
    expect(formatBuildLabel(undefined)).toBe('Build dev')
    expect(formatBuildLabel('  ')).toBe('Build dev')
  })
})

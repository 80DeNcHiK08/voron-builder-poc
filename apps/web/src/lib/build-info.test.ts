import { describe, expect, it } from 'vitest'
import { formatBuildInfo } from './build-info'

describe('formatBuildInfo', () => {
  it('shows the short commit sha when the commit is known', () => {
    expect(formatBuildInfo('0123456789abcdef')).toBe('Build 0123456')
  })

  it('shows dev when the commit is unknown', () => {
    expect(formatBuildInfo('')).toBe('Build dev')
    expect(formatBuildInfo(undefined)).toBe('Build dev')
    expect(formatBuildInfo('  ')).toBe('Build dev')
  })
})

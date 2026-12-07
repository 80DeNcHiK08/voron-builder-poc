import { describe, expect, it } from 'vitest'
import { formatBuildLabel } from './build-info'

describe('formatBuildLabel', () => {
  it('shows the short commit sha when known', () => {
    expect(formatBuildLabel('0123456789abcdef0123456789abcdef01234567')).toBe('Build 0123456')
  })

  it('keeps a sha that is already short', () => {
    expect(formatBuildLabel('abc1234')).toBe('Build abc1234')
  })

  it.each([undefined, '', '   '])('shows dev when the commit is unknown (%j)', (sha) => {
    expect(formatBuildLabel(sha)).toBe('Build dev')
  })
})

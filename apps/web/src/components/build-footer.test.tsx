import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BuildFooter } from './build-footer'

describe('BuildFooter', () => {
  it('renders the build text in a contentinfo footer', () => {
    render(<BuildFooter />)
    expect(screen.getByRole('contentinfo')).toHaveTextContent(/^Build \S+$/)
  })
})

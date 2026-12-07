import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { BuildFooter } from './build-footer'

it('renders the build label in a footer', () => {
  render(<BuildFooter />)
  expect(screen.getByRole('contentinfo')).toHaveTextContent(/^Build \S+$/)
})

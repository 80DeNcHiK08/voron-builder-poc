import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Attribution } from './attribution'

const data = {
  title: 'Voron 2.4 r2',
  authors: ['Voron Design', 'Someone Else'],
  license: 'GPL-3.0-only',
  sourceUrl: 'https://github.com/VoronDesign/Voron-2',
  commit: '7b32e405f0719881cca782500c822e01e3b16bf2',
}

describe('Attribution', () => {
  it('renders the credit sentence', () => {
    render(<Attribution attribution={data} />)
    expect(screen.getByTestId('attribution')).toHaveTextContent(
      'Derived from Voron 2.4 r2 by Voron Design, Someone Else, licensed GPL-3.0-only.',
    )
  })

  it('links to the source at the commit', () => {
    render(<Attribution attribution={data} />)
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      'https://github.com/VoronDesign/Voron-2/tree/7b32e405f0719881cca782500c822e01e3b16bf2',
    )
  })
})

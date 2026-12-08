import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useSelection } from '@/lib/selection'
import { Configurator } from './configurator'

describe('Configurator', () => {
  beforeEach(() => useSelection.getState().reset())

  it('is consistent with nothing selected', () => {
    render(<Configurator />)
    expect(screen.getByRole('status')).toHaveTextContent('Selection is consistent.')
  })

  it('says why a selection is blocked', () => {
    render(<Configurator />)
    fireEvent.click(screen.getByLabelText('Voron Tap'))
    expect(screen.getByRole('status')).toHaveTextContent('Voron Tap requires Stealthburner toolhead')
  })
})

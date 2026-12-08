import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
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

describe('Configurator autosave', () => {
  beforeEach(() => {
    useSelection.getState().reset()
    localStorage.clear()
    window.location.hash = ''
  })

  it('restores the saved selection', async () => {
    const { selectionToBuild } = await import('@/lib/build-io')
    localStorage.setItem('voron-builder:selection', JSON.stringify(selectionToBuild(['klicky'])))
    render(<Configurator />)
    await waitFor(() => expect(screen.getByLabelText('Klicky probe')).toBeChecked())
  })

  it('ignores storage failures', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    render(<Configurator />)
    fireEvent.click(screen.getByLabelText('Klicky probe'))
    expect(screen.getByLabelText('Klicky probe')).toBeChecked()
    vi.restoreAllMocks()
  })

  it('shows the broken link message', async () => {
    window.location.hash = '#b=AAAA'
    render(<Configurator />)
    expect(await screen.findByRole('alert')).toHaveTextContent('This link is broken')
  })

  it('keeps the saved build when the link is broken', async () => {
    const { selectionToBuild } = await import('@/lib/build-io')
    localStorage.setItem('voron-builder:selection', JSON.stringify(selectionToBuild(['klicky'])))
    window.location.hash = '#b=AAAA'
    render(<Configurator />)
    await screen.findByRole('alert')
    await waitFor(() => expect(screen.getByLabelText('Klicky probe')).toBeChecked())
    expect(localStorage.getItem('voron-builder:selection')).toContain('klicky')
  })
})

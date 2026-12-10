import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { saveBuild } from '@/lib/build-io'
import { useSelection } from '@/lib/selection'
import { fixtureCatalog } from '@/test/fixture-catalog'
import { Configurator } from './configurator'

const renderIt = () => render(<Configurator catalog={fixtureCatalog} />)
const section = (name: string) => screen.getByRole('region', { name })

describe('Configurator', () => {
  beforeEach(() => {
    useSelection.getState().reset()
    localStorage.clear()
    window.location.hash = ''
  })

  it('is consistent with the defaults and offers every size without a kit', () => {
    renderIt()
    expect(screen.getByRole('status')).toHaveTextContent('Selection is consistent.')
    const sizes = within(screen.getByLabelText('Size')).getAllByRole('option')
    expect(sizes.map((o) => o.textContent)).toEqual(['250 mm', '300 mm', '350 mm'])
    const kits = within(screen.getByLabelText('Kit')).getAllByRole('option')
    expect(kits.map((o) => o.textContent)).toEqual(['No kit', 'Acme Pro'])
  })

  it('says why a selection is blocked', () => {
    renderIt()
    fireEvent.click(screen.getByLabelText('Tap probe'))
    expect(screen.getByRole('status')).toHaveTextContent('Tap probe requires Fancy head')
  })

  it('applies a kit: size, choices, mods marked from kit, and only kit sizes', () => {
    renderIt()
    fireEvent.change(screen.getByLabelText('Size'), { target: { value: '250' } })
    fireEvent.change(screen.getByLabelText('Kit'), { target: { value: 'kit' } })
    expect(screen.getByLabelText('Size')).toHaveValue('300')
    expect(within(screen.getByLabelText('Size')).getAllByRole('option')).toHaveLength(2)
    expect(screen.getByLabelText('Tap probe')).toBeChecked()
    expect(screen.getByLabelText('Cool mod')).toBeChecked()
    expect(screen.getByText('from kit')).toBeInTheDocument()
    // The kit mod can be removed.
    fireEvent.click(screen.getByLabelText('Cool mod'))
    expect(screen.getByLabelText('Cool mod')).not.toBeChecked()
  })

  it('shows problems with explain messages and no notes box', () => {
    renderIt()
    fireEvent.click(screen.getByLabelText('Cool mod'))
    fireEvent.click(screen.getByLabelText('Other mod'))
    expect(screen.getByRole('status')).toHaveTextContent('Other mod conflicts with Cool mod')
    expect(screen.queryByRole('note')).toBeNull()
  })

  it('shows notes separately from problems and does not block', async () => {
    saveBuild({
      schemaVersion: 1,
      printer: 'voron-2.4r2',
      size: 300,
      kit: null,
      choices: {},
      mods: [{ id: 'mod', version: '1.0.0' }],
    })
    renderIt()
    const note = await screen.findByRole('note', { name: 'Notes' })
    expect(note).toHaveTextContent('version 1.0.0 of the mod mod')
    expect(screen.getByRole('status')).toHaveTextContent('Selection is consistent.')
  })

  it('shows the three BoM sections, leftovers and attribution', () => {
    renderIt()
    expect(within(section('In kit')).getByText('Nothing here.')).toBeInTheDocument()
    expect(within(section('Buy separately')).getByText('Screw')).toBeInTheDocument()
    expect(within(section('Buy separately')).getByText('(fasteners)')).toBeInTheDocument()
    expect(within(section('Print')).getByText('Bracket')).toBeInTheDocument()
    expect(within(section('Print')).getByText('(main)')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Kit'), { target: { value: 'kit' } })
    expect(within(section('In kit')).getByText('Screw')).toBeInTheDocument()
    expect(within(section('Kit parts left over')).getByText('Screw')).toBeInTheDocument()
    expect(within(section('Print')).getByText('Cover')).toBeInTheDocument()

    const attribution = screen.getByTestId('bom-attribution')
    expect(attribution).toHaveTextContent('Derived from Example design by Ann, Bob, licensed GPL-3.0-only.')
    expect(within(attribution).getByRole('link')).toHaveAttribute(
      'href',
      'https://example.com/design/tree/0123456789abcdef0123456789abcdef01234567',
    )
  })

  it('downloads the BoM as CSV and Markdown', () => {
    const anchors: HTMLAnchorElement[] = []
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      anchors.push(this)
    })
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: 'Export BoM (CSV)' }))
    fireEvent.click(screen.getByRole('button', { name: 'Export BoM (Markdown)' }))
    expect(anchors.map((a) => a.download)).toEqual(['bom.csv', 'bom.md'])
    vi.restoreAllMocks()
  })
})

describe('Configurator autosave', () => {
  beforeEach(() => {
    useSelection.getState().reset()
    localStorage.clear()
    window.location.hash = ''
  })

  it('restores the saved build', async () => {
    saveBuild({
      schemaVersion: 1,
      printer: 'voron-2.4r2',
      size: 350,
      kit: { id: 'kit', revision: 'r2' },
      choices: { probe: 'tap' },
      mods: [{ id: 'mod', version: '2.0.0' }],
    })
    renderIt()
    await waitFor(() => expect(screen.getByLabelText('Size')).toHaveValue('350'))
    expect(screen.getByLabelText('Kit')).toHaveValue('kit')
    expect(screen.getByLabelText('Tap probe')).toBeChecked()
    expect(screen.getByLabelText('Cool mod')).toBeChecked()
  })

  it('ignores storage failures', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    renderIt()
    fireEvent.click(screen.getByLabelText('Other mod'))
    expect(screen.getByLabelText('Other mod')).toBeChecked()
    vi.restoreAllMocks()
  })

  it('shows the broken link message', async () => {
    window.location.hash = '#b=AAAA'
    renderIt()
    expect(await screen.findByRole('alert')).toHaveTextContent('This link is broken')
  })

  it('keeps the saved build when the link is broken', async () => {
    saveBuild({ schemaVersion: 1, printer: 'voron-2.4r2', size: 300, kit: null, choices: {}, mods: [{ id: 'other', version: '1.0.0' }] })
    window.location.hash = '#b=AAAA'
    renderIt()
    await screen.findByRole('alert')
    await waitFor(() => expect(screen.getByLabelText('Other mod')).toBeChecked())
    expect(localStorage.getItem('voron-builder:selection')).toContain('other')
  })
})

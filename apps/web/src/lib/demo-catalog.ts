import { itemSchema } from '@voron-builder/core'

/**
 * Placeholder data to exercise the resolver in the UI. It is not real Voron
 * data. The real catalog comes from data files, see docs/specs.
 */
export const demoCatalog = [
  { id: 'stealthburner', name: 'Stealthburner toolhead' },
  { id: 'tap', name: 'Voron Tap', requires: ['stealthburner'] },
  { id: 'klicky', name: 'Klicky probe', conflicts: ['tap'] },
].map((item) => itemSchema.parse(item))

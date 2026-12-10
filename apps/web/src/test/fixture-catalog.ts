import { catalogSchema } from '@voron-builder/core'

const sha = '0123456789abcdef0123456789abcdef01234567'

/** A small hand-written catalog for component tests; not Voron data. */
export const fixtureCatalog = catalogSchema.parse({
  printer: 'voron-2.4r2',
  attribution: [
    { title: 'Example design', authors: ['Ann', 'Bob'], license: 'GPL-3.0-only', sourceUrl: 'https://example.com/design', commit: sha },
  ],
  parts: [
    { id: 'screw', name: 'Screw', kind: 'bought', category: 'fasteners' },
    { id: 'motor', name: 'Motor', kind: 'bought', category: 'motion' },
    { id: 'bracket', name: 'Bracket', kind: 'printed', category: 'frame', colour: 'main' },
    { id: 'cover', name: 'Cover', kind: 'printed', category: 'body', colour: 'accent' },
  ],
  base: [
    { part: 'screw', quantity: 4 },
    { part: 'motor', quantity: 3, sizes: [300, 350] },
    { part: 'motor', quantity: 2, sizes: [250] },
  ],
  optionGroups: [
    {
      id: 'probe',
      name: 'Probe',
      default: 'inductive',
      choices: [
        { id: 'inductive', name: 'Inductive', bom: [{ part: 'bracket', quantity: 1 }] },
        { id: 'tap', name: 'Tap probe', requires: ['head'], bom: [{ part: 'cover', quantity: 1 }] },
      ],
    },
    {
      id: 'head',
      name: 'Head',
      default: 'plain',
      choices: [
        { id: 'plain', name: 'Plain head' },
        { id: 'head', name: 'Fancy head', conflicts: ['plain'] },
      ],
    },
  ],
  kits: [
    {
      id: 'kit',
      vendor: 'Acme',
      variant: 'Pro',
      revision: 'r2',
      sizes: [300, 350],
      source: { url: 'https://example.com/kit', checked: '2026-01-15' },
      choices: { probe: 'tap' },
      mods: ['mod'],
      items: [
        { part: 'screw', quantity: 10, covers: [] },
        { part: 'motor', quantity: 2, covers: [] },
      ],
    },
  ],
  mods: [
    {
      title: 'Cool mod',
      creator: 'C',
      description: '',
      printer_compatibility: ['Voron2.4'],
      cad: 'cad',
      id: 'mod',
      version: '2.0.0',
      license: 'GPL-3.0-only',
      source: { repo: 'a/b', commit: sha, path: 'x' },
      bom: [{ part: 'cover', quantity: 2 }],
    },
    {
      title: 'Other mod',
      creator: 'C',
      description: '',
      printer_compatibility: ['Voron2.4'],
      cad: 'cad',
      id: 'other',
      version: '1.0.0',
      license: 'GPL-3.0-only',
      source: { repo: 'a/b', commit: sha, path: 'y' },
      conflicts: ['mod'],
    },
  ],
})

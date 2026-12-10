import { catalogSchema, type Catalog } from './catalog.ts'
import type { BuildFile } from './data-schemas.ts'

const sha = '0123456789abcdef0123456789abcdef01234567'

/** A small hand-written catalog for tests; not Voron data. */
export function makeCatalog(): Catalog {
  return catalogSchema.parse({
    printer: 'voron-2.4r2',
    attribution: [{ title: 'T', authors: ['A'], license: 'GPL-3.0-only', sourceUrl: 'https://example.com', commit: sha }],
    parts: [
      { id: 'screw', name: 'Screw', kind: 'bought', category: 'fasteners' },
      { id: 'motor', name: 'Motor', kind: 'bought', category: 'motion' },
      { id: 'motor-b', name: 'Better motor', kind: 'bought', category: 'motion' },
      { id: 'bracket', name: 'Bracket', kind: 'printed', category: 'frame', colour: 'main' },
      { id: 'cover', name: 'Cover', kind: 'printed', category: 'body', colour: 'accent' },
    ],
    base: [
      { part: 'screw', quantity: 4 },
      { part: 'motor', quantity: 2, sizes: [250] },
      { part: 'motor', quantity: 3, sizes: [300, 350] },
    ],
    optionGroups: [
      {
        id: 'probe',
        name: 'Probe',
        default: 'inductive',
        choices: [
          { id: 'inductive', name: 'Inductive', bom: [{ part: 'bracket', quantity: 1 }] },
          { id: 'tap', name: 'Tap', requires: ['head'], bom: [{ part: 'cover', quantity: 1 }] },
        ],
      },
      {
        id: 'head',
        name: 'Head',
        default: 'plain',
        choices: [
          { id: 'plain', name: 'Plain' },
          { id: 'head', name: 'Fancy head', conflicts: ['plain'] },
        ],
      },
    ],
    kits: [
      {
        id: 'kit',
        vendor: 'V',
        variant: 'Std',
        revision: 'r2',
        sizes: [300, 350],
        source: { url: 'https://example.com/kit', checked: '2026-01-15' },
        choices: { probe: 'tap' },
        mods: ['mod'],
        items: [
          { part: 'screw', quantity: 10, covers: [] },
          { part: 'motor-b', quantity: 2, covers: ['motor'], sizes: [350] },
          { part: 'bracket', quantity: 5, covers: [] },
        ],
      },
    ],
    mods: [
      {
        title: 'Mod',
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
    ],
  })
}

export function makeBuild(overrides: Partial<BuildFile> = {}): BuildFile {
  return { schemaVersion: 1, printer: 'voron-2.4r2', size: 300, kit: null, choices: {}, mods: [], ...overrides }
}

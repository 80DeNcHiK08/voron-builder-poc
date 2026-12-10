/** A part line of an item's BoM. Quantities are per build. */
export interface BomLine {
  part: string
  quantity: number
  kind: 'bought' | 'printed'
}

/**
 * Data shared by base options and mods. The resolver only looks at the
 * relations and the BoM; the rest of the catalog data is handled elsewhere.
 */
export interface Item {
  id: string
  name: string
  requires: string[]
  conflicts: string[]
  replaces: string[]
  bom: BomLine[]
}

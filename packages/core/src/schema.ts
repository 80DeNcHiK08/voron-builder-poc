import { z } from 'zod'

/** A part that can be bought or printed. Quantities are per build. */
export const bomLineSchema = z.object({
  part: z.string().min(1),
  quantity: z.number().int().positive(),
  kind: z.enum(['bought', 'printed']),
})

/**
 * Data shared by base options and mods. The resolver only looks at the
 * relations, the BoM and the 3D data are handled elsewhere.
 */
export const itemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  requires: z.array(z.string()).default([]),
  conflicts: z.array(z.string()).default([]),
  replaces: z.array(z.string()).default([]),
  bom: z.array(bomLineSchema).default([]),
})

export type BomLine = z.infer<typeof bomLineSchema>
export type Item = z.infer<typeof itemSchema>

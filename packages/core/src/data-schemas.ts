import { z } from 'zod'

/** Lowercase kebab-case: `tap-probe` is fine, `Tap Probe` and `tap_probe` are not. */
export const idSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be lowercase kebab-case, for example "tap-probe"')

const nameSchema = z.string().min(1)
const idListSchema = z.array(idSchema).default([])
const idMapSchema = z.record(idSchema, idSchema)

/** Where a file in a third-party repository comes from, pinned to a commit. */
export const sourceRefSchema = z.strictObject({
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'must look like "owner/name"'),
  commit: z.string().regex(/^[0-9a-f]{40}$/, 'must be a full 40-character lowercase SHA'),
  path: z.string().min(1),
})

/** Credit for third-party data: what it is, who made it, under which license and where it lives. */
export const attributionSchema = z
  .strictObject({
    title: nameSchema,
    authors: z.array(nameSchema).min(1),
    license: z.string().regex(/^[A-Za-z0-9.+-]+$/, 'must be an SPDX license id, for example "GPL-3.0-only"'),
    sourceUrl: z.url(),
    /** Git commit of the source. Omit it for a source that is not in git and pin `files` instead. */
    commit: z
      .string()
      .regex(/^[0-9a-f]{40}$/, 'must be a full 40-character lowercase SHA')
      .optional(),
    /** Files of a source that is not in git, pinned by SHA-256. */
    files: z
      .array(
        z.strictObject({
          path: z.string().min(1),
          sha256: z.string().regex(/^[0-9a-f]{64}$/, 'must be a full 64-character lowercase SHA-256'),
        }),
      )
      .optional(),
  })
  .check((ctx) => {
    if (ctx.value.commit === undefined && (ctx.value.files === undefined || ctx.value.files.length === 0)) {
      ctx.issues.push({
        code: 'custom',
        message: 'must pin the source with a commit or with files',
        path: ['commit'],
        input: undefined,
      })
    }
  })
export type Attribution = z.infer<typeof attributionSchema>

export const printerSizeSchema = z.literal([250, 300, 350])
const sizesSchema = z.array(printerSizeSchema).min(1)

/**
 * A BoM line inside an option choice, a mod or the base. Without `sizes` the
 * entry applies to every printer size.
 */
export const bomEntrySchema = z.strictObject({
  part: idSchema,
  quantity: z.number().int().positive(),
  sizes: sizesSchema.optional(),
})

const partBase = {
  id: idSchema,
  name: nameSchema,
  category: z.string().min(1),
  source: sourceRefSchema.optional(),
}

export const partSchema = z.discriminatedUnion('kind', [
  z.strictObject({ ...partBase, kind: z.literal('bought') }),
  z.strictObject({
    ...partBase,
    kind: z.literal('printed'),
    colour: z.enum(['main', 'accent', 'translucent', 'opaque']),
  }),
])

export const optionChoiceSchema = z.strictObject({
  id: idSchema,
  name: nameSchema,
  requires: idListSchema,
  conflicts: idListSchema,
  replaces: idListSchema,
  bom: z.array(bomEntrySchema).default([]),
})

export const optionGroupSchema = z
  .strictObject({
    id: idSchema,
    name: nameSchema,
    default: idSchema,
    choices: z.array(optionChoiceSchema).min(1),
  })
  .check((ctx) => {
    if (!ctx.value.choices.some((choice) => choice.id === ctx.value.default)) {
      ctx.issues.push({
        code: 'custom',
        message: 'default must be the id of one of the choices',
        path: ['default'],
        input: ctx.value.default,
      })
    }
  })

export const kitProfileSchema = z.strictObject({
  id: idSchema,
  vendor: nameSchema,
  variant: nameSchema,
  revision: nameSchema,
  sizes: sizesSchema,
  source: z.strictObject({ url: z.url(), checked: z.iso.date() }),
  choices: idMapSchema,
  mods: idListSchema,
  items: z.array(
    z.strictObject({
      part: idSchema,
      quantity: z.number().int().positive(),
      covers: idListSchema,
      sizes: sizesSchema.optional(),
    }),
  ),
  substitutions: idMapSchema.default({}),
})

export const modManifestSchema = z.strictObject({
  // Fields of the VoronUsers `.metadata.yml`.
  title: nameSchema,
  creator: nameSchema,
  description: z.string(),
  printer_compatibility: z.array(z.string().min(1)).min(1),
  cad: z.string().min(1),
  images: z.array(z.string().min(1)).default([]),
  // Fields added by this project.
  id: idSchema,
  version: nameSchema,
  license: z.string().regex(/^[A-Za-z0-9.+-]+$/, 'must be an SPDX license id, for example "GPL-3.0-only"'),
  source: sourceRefSchema,
  requires: idListSchema,
  conflicts: idListSchema,
  replaces: idListSchema,
  bom: z.array(bomEntrySchema).default([]),
  attach_points: z.array(z.strictObject({ name: nameSchema, part: idSchema })).default([]),
})

export const buildFileSchema = z.strictObject({
  schemaVersion: z.literal(1),
  printer: z.literal('voron-2.4r2'),
  size: printerSizeSchema,
  kit: z.strictObject({ id: idSchema, revision: nameSchema }).nullable(),
  choices: idMapSchema,
  mods: z.array(z.strictObject({ id: idSchema, version: nameSchema })),
})

export type Part = z.infer<typeof partSchema>
export type OptionChoice = z.infer<typeof optionChoiceSchema>
export type OptionGroup = z.infer<typeof optionGroupSchema>
export type KitProfile = z.infer<typeof kitProfileSchema>
export type ModManifest = z.infer<typeof modManifestSchema>
export type BuildFile = z.infer<typeof buildFileSchema>

/** Every data schema by name, used for fixtures and JSON Schema export. */
export const dataSchemas = {
  part: partSchema,
  optionGroup: optionGroupSchema,
  kitProfile: kitProfileSchema,
  modManifest: modManifestSchema,
  buildFile: buildFileSchema,
} as const

/** Axis-aligned bounding box in metres: `[min, max]`, each `[x, y, z]`. */
const vec3Schema = z.tuple([z.number(), z.number(), z.number()])
export const bboxSchema = z.strictObject({ min: vec3Schema, max: vec3Schema })

/** One split node of the asset pipeline output, with its own detail GLB. */
export const assetNodeSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  parent: idSchema.nullable(),
  bbox: bboxSchema,
  file: z.string().min(1),
  triangles: z.number().int().nonnegative(),
  bytes: z.number().int().nonnegative(),
})

/** `manifest.json` written next to `overview.glb` and `nodes/<id>.glb`. */
export const assetManifestSchema = z.strictObject({
  version: z.literal(1),
  source: sourceRefSchema,
  nodes: z.array(assetNodeSchema),
})
export type AssetManifest = z.infer<typeof assetManifestSchema>

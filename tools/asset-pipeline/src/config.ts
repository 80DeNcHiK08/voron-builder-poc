import { z } from 'zod'
import { sourceRefSchema } from '@voron-builder/core'

const MiB = 1024 * 1024

/** Split config: which nodes get their own detail file, plus the size budgets. */
export const splitConfigSchema = z
  .strictObject({
    source: sourceRefSchema,
    /** Names of nodes that become their own file. */
    splitNodes: z.array(z.string().min(1)).default([]),
    /** Nodes at this depth become their own file (scene children have depth 1). */
    maxDepth: z.number().int().positive().optional(),
    budgets: z
      .strictObject({
        overviewTriangles: z.number().int().positive().default(300_000),
        overviewBytes: z.number().int().positive().default(8 * MiB),
      })
      .prefault({}),
    /**
     * Overview only: leave out meshes whose bounding-box diagonal is below this fraction of the
     * whole model's diagonal (screws, nuts, inserts). Each top-level assembly keeps its largest
     * mesh. The pipeline raises the threshold step by step if the budgets are still missed.
     * Node detail files always keep every mesh.
     */
    overviewMinPartSize: z.number().min(0).max(1).default(0.02),
    /** Hard limit per output file. Cloudflare static assets (Workers and Pages) allow 25 MiB. */
    maxFileBytes: z
      .number()
      .int()
      .positive()
      .default(25 * MiB),
  })
  .refine((c) => c.splitNodes.length > 0 || c.maxDepth !== undefined, {
    message: 'give splitNodes or maxDepth',
  })

export type SplitConfig = z.infer<typeof splitConfigSchema>

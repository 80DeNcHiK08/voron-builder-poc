import { z } from 'zod'
import {
  attributionSchema,
  bomEntrySchema,
  dataSchemas,
  kitProfileSchema,
  modManifestSchema,
  optionGroupSchema,
  partSchema,
} from './data-schemas.ts'

export const catalogSchema = z
  .strictObject({
    printer: z.literal('voron-2.4r2'),
    attribution: z.array(attributionSchema).min(1),
    parts: z.array(partSchema),
    base: z.array(bomEntrySchema).default([]),
    optionGroups: z.array(optionGroupSchema),
    kits: z.array(kitProfileSchema),
    mods: z.array(modManifestSchema),
  })
  .check((ctx) => {
    const catalog = ctx.value
    const report = (path: (string | number)[], message: string) =>
      ctx.issues.push({ code: 'custom', message, path, input: undefined })

    const partIds = new Set<string>()
    catalog.parts.forEach((part, i) => {
      if (partIds.has(part.id)) report(['parts', i, 'id'], `duplicate part id "${part.id}"`)
      partIds.add(part.id)
    })
    const checkPart = (path: (string | number)[], id: string) => {
      if (!partIds.has(id)) report(path, `unknown part id "${id}"`)
    }

    // Choices and mods share one namespace, because `requires` and `conflicts` can name either.
    const itemIds = new Set<string>()
    const claim = (path: (string | number)[], id: string) => {
      if (itemIds.has(id)) report(path, `duplicate id "${id}" across option choices and mods`)
      itemIds.add(id)
    }
    catalog.optionGroups.forEach((group, g) =>
      group.choices.forEach((choice, c) => claim(['optionGroups', g, 'choices', c, 'id'], choice.id)),
    )
    catalog.mods.forEach((mod, m) => claim(['mods', m, 'id'], mod.id))

    const checkItem = (
      path: (string | number)[],
      item: { requires: string[]; conflicts: string[]; replaces: string[]; bom: { part: string }[] },
    ) => {
      item.bom.forEach((entry, i) => checkPart([...path, 'bom', i, 'part'], entry.part))
      item.replaces.forEach((id, i) => checkPart([...path, 'replaces', i], id))
      for (const key of ['requires', 'conflicts'] as const) {
        item[key].forEach((id, i) => {
          if (!itemIds.has(id)) report([...path, key, i], `unknown ${key} target "${id}"`)
        })
      }
    }

    catalog.base.forEach((entry, i) => checkPart(['base', i, 'part'], entry.part))
    catalog.optionGroups.forEach((group, g) =>
      group.choices.forEach((choice, c) => checkItem(['optionGroups', g, 'choices', c], choice)),
    )
    catalog.mods.forEach((mod, m) => checkItem(['mods', m], mod))

    const modIds = new Set(catalog.mods.map((mod) => mod.id))
    const groups = new Map(
      catalog.optionGroups.map((group) => [group.id, new Set(group.choices.map((c) => c.id))]),
    )
    catalog.kits.forEach((kit, k) => {
      kit.items.forEach((item, i) => {
        checkPart(['kits', k, 'items', i, 'part'], item.part)
        item.covers.forEach((id, c) => checkPart(['kits', k, 'items', i, 'covers', c], id))
      })
      for (const [official, replacement] of Object.entries(kit.substitutions)) {
        checkPart(['kits', k, 'substitutions', official], official)
        checkPart(['kits', k, 'substitutions', official], replacement)
      }
      for (const [group, choice] of Object.entries(kit.choices)) {
        const choices = groups.get(group)
        if (!choices) report(['kits', k, 'choices', group], `unknown option group "${group}"`)
        else if (!choices.has(choice)) {
          report(['kits', k, 'choices', group], `"${choice}" is not a choice of option group "${group}"`)
        }
      }
      kit.mods.forEach((id, i) => {
        if (!modIds.has(id)) report(['kits', k, 'mods', i], `unknown mod "${id}"`)
      })
    })
  })

export type Catalog = z.infer<typeof catalogSchema>

/** Every data schema by name, including the catalog, used for fixtures and JSON Schema export. */
export const allDataSchemas = { ...dataSchemas, catalog: catalogSchema } as const

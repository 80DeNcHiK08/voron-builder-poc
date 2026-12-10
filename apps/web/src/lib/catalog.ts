import { catalogSchema } from '@voron-builder/core'
import catalogJson from '@voron-builder/catalog/catalog.json'

/** The catalog built from `data/voron-2.4r2` by `tools/catalog`. */
export const catalog = catalogSchema.parse(catalogJson)

import { mkdirSync, writeFileSync } from 'node:fs'
import { loadCatalog, CatalogError } from './load-catalog.ts'

const dataDir = new URL('../../../data/voron-2.4r2', import.meta.url)
const outDir = new URL('../dist/', import.meta.url)

try {
  const catalog = loadCatalog(dataDir.pathname)
  mkdirSync(outDir, { recursive: true })
  writeFileSync(new URL('catalog.json', outDir), `${JSON.stringify(catalog, null, 2)}\n`)
  console.log(
    `catalog: ${catalog.parts.length} parts, ${catalog.optionGroups.length} option groups, ` +
      `${catalog.kits.length} kits, ${catalog.mods.length} mods`,
  )
} catch (error) {
  if (error instanceof CatalogError) {
    console.error(`Invalid catalog data in data/voron-2.4r2:\n${error.problems.map((p) => `  ${p}`).join('\n')}`)
    process.exit(1)
  }
  throw error
}

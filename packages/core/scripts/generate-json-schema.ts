import { mkdirSync, writeFileSync } from 'node:fs'
import { jsonSchemaFiles } from '../src/json-schema.ts'

const dir = new URL('../json-schema/', import.meta.url)
mkdirSync(dir, { recursive: true })
for (const [file, content] of Object.entries(jsonSchemaFiles())) {
  writeFileSync(new URL(file, dir), content)
}

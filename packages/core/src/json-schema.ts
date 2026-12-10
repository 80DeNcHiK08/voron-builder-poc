import { z } from 'zod'
import { allDataSchemas } from './catalog.ts'

/** JSON Schema file contents by file name, from Zod's built-in export. */
export function jsonSchemaFiles(): Record<string, string> {
  const files: Record<string, string> = {}
  for (const [name, schema] of Object.entries(allDataSchemas)) {
    files[`${name}.schema.json`] = `${JSON.stringify(z.toJSONSchema(schema), null, 2)}\n`
  }
  return files
}

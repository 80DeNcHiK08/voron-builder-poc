import { z } from 'zod'
import { dataSchemas } from './data-schemas.ts'

/** JSON Schema file contents by file name, from Zod's built-in export. */
export function jsonSchemaFiles(): Record<string, string> {
  const files: Record<string, string> = {}
  for (const [name, schema] of Object.entries(dataSchemas)) {
    files[`${name}.schema.json`] = `${JSON.stringify(z.toJSONSchema(schema), null, 2)}\n`
  }
  return files
}

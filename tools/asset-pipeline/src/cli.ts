#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { splitConfigSchema } from './config.ts'
import { PipelineError, runPipeline } from './pipeline.ts'

const [input, configPath, outDir] = process.argv.slice(2)
if (!input || !configPath || !outDir) {
  console.error('usage: asset-pipeline <input.glb> <split-config.json> <out-dir>')
  process.exit(2)
}

try {
  const config = splitConfigSchema.parse(JSON.parse(readFileSync(configPath, 'utf8')))
  const { files } = await runPipeline(new Uint8Array(readFileSync(input)), config)
  for (const [file, data] of files) {
    const target = join(outDir, file)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, data)
  }
  console.log(`wrote ${files.size} files to ${outDir}`)
} catch (error) {
  console.error(error instanceof PipelineError ? error.message : error)
  process.exit(1)
}

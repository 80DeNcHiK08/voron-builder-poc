import { type BuildFile, buildFileSchema } from './data-schemas.ts'

/** Longest share link we allow, in characters. */
export const MAX_LINK_LENGTH = 2000
const HASH_PREFIX = '#b='

export type DecodeError = 'corrupt' | 'newer-version' | 'unknown-printer'
export type DecodeResult = { ok: true; build: BuildFile } | { ok: false; error: DecodeError }
export type ShareLinkResult = { ok: true; url: string } | { ok: false; reason: 'too-long' }

// Browser and Node APIs are reached through globalThis, so core needs no DOM typings.
interface ByteStream {
  readable: { getReader(): { read(): Promise<{ done: boolean; value?: Uint8Array }> } }
  writable: { getWriter(): { write(chunk: Uint8Array): Promise<void>; close(): Promise<void> } }
}
interface WebApis {
  CompressionStream: new (format: 'deflate-raw') => ByteStream
  DecompressionStream: new (format: 'deflate-raw') => ByteStream
  TextEncoder: new () => { encode(text: string): Uint8Array }
  TextDecoder: new (label: string, options: { fatal: boolean }) => { decode(bytes: Uint8Array): string }
  btoa(data: string): string
  atob(data: string): string
}
const web = globalThis as unknown as WebApis

async function transform(stream: ByteStream, input: Uint8Array): Promise<Uint8Array> {
  const writer = stream.writable.getWriter()
  const reader = stream.readable.getReader()
  // Errors surface through the reader; keep the writer's rejection from going unhandled.
  const writing = writer.write(input).then(() => writer.close())
  writing.catch(() => undefined)
  const chunks: Uint8Array[] = []
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) chunks.push(value)
  }
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0))
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.length
  }
  return out
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return web.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(text: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('not base64url')
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/')
  const binary = web.atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

/** JSON, then deflate-raw, then base64url. */
export async function encodeBuild(build: BuildFile): Promise<string> {
  const json = new web.TextEncoder().encode(JSON.stringify(build))
  return toBase64Url(await transform(new web.CompressionStream('deflate-raw'), json))
}

/** Validates parsed JSON as a build file. Never throws. */
export function parseBuild(data: unknown): DecodeResult {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { ok: false, error: 'corrupt' }
  }
  const record = data as Record<string, unknown>
  if (typeof record.schemaVersion === 'number' && record.schemaVersion > 1) {
    return { ok: false, error: 'newer-version' }
  }
  if (typeof record.printer === 'string' && record.printer !== 'voron-2.4r2') {
    return { ok: false, error: 'unknown-printer' }
  }
  const parsed = buildFileSchema.safeParse(data)
  return parsed.success ? { ok: true, build: parsed.data } : { ok: false, error: 'corrupt' }
}

/** Parses the text of an exported build file. Never throws. */
export function parseBuildJson(text: string): DecodeResult {
  try {
    return parseBuild(JSON.parse(text))
  } catch {
    return { ok: false, error: 'corrupt' }
  }
}

/** Reverses `encodeBuild`. Never throws. */
export async function decodeBuild(text: string): Promise<DecodeResult> {
  try {
    const bytes = await transform(new web.DecompressionStream('deflate-raw'), fromBase64Url(text))
    return parseBuildJson(new web.TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    return { ok: false, error: 'corrupt' }
  }
}

/** Builds `<origin>/#b=<encoded>`, or says why it is not possible. */
export async function createShareLink(origin: string, build: BuildFile): Promise<ShareLinkResult> {
  const url = `${origin}/${HASH_PREFIX}${await encodeBuild(build)}`
  return url.length <= MAX_LINK_LENGTH ? { ok: true, url } : { ok: false, reason: 'too-long' }
}

/** Extracts the encoded build from a location hash such as `#b=...`, or null. */
export function buildFromHash(hash: string): string | null {
  return hash.startsWith(HASH_PREFIX) ? hash.slice(HASH_PREFIX.length) : null
}

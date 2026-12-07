// Minimal typings for the Node APIs used by tests, so we need no @types/node.
declare module 'node:fs' {
  export function readFileSync(path: string | URL, encoding: 'utf8'): string
  export function readdirSync(path: string | URL): string[]
}

declare class URL {
  constructor(input: string, base?: string | URL)
}
interface ImportMeta {
  url: string
}

import type { Material, Object3D, Texture } from 'three'
import { Mesh } from 'three'

/** Free the GPU resources held by an object tree: geometry, materials and their textures. */
export function disposeObject(root: Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof Mesh)) return
    obj.geometry.dispose()
    const materials: Material[] = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (isTexture(value)) value.dispose()
      }
      material.dispose()
    }
  })
}

function isTexture(value: unknown): value is Texture {
  return typeof value === 'object' && value !== null && (value as Texture).isTexture === true
}

export const DEFAULT_CACHE_BYTES = 150 * 1024 * 1024

/** In-memory least-recently-used cache with a byte cap. Evicted values are disposed. */
export class DetailCache<T> {
  private readonly entries = new Map<string, { value: T; bytes: number }>()
  private total = 0

  private readonly capBytes: number
  private readonly dispose: (value: T) => void

  constructor(capBytes: number = DEFAULT_CACHE_BYTES, dispose: (value: T) => void = () => {}) {
    this.capBytes = capBytes
    this.dispose = dispose
  }

  get totalBytes(): number {
    return this.total
  }

  has(key: string): boolean {
    return this.entries.has(key)
  }

  keys(): string[] {
    return [...this.entries.keys()]
  }

  /** Returns the value and marks it most recently used. */
  get(key: string): T | undefined {
    const entry = this.entries.get(key)
    if (!entry) return undefined
    this.entries.delete(key)
    this.entries.set(key, entry)
    return entry.value
  }

  /** Adds a value, then evicts least recently used entries until under the cap. The new entry is kept. */
  set(key: string, value: T, bytes: number): void {
    const old = this.entries.get(key)
    if (old) {
      this.entries.delete(key)
      this.total -= old.bytes
      if (old.value !== value) this.dispose(old.value)
    }
    this.entries.set(key, { value, bytes })
    this.total += bytes
    for (const [k, entry] of this.entries) {
      if (this.total <= this.capBytes || k === key) break
      this.entries.delete(k)
      this.total -= entry.bytes
      this.dispose(entry.value)
    }
  }
}

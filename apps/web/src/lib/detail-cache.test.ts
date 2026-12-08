import { describe, expect, it, vi } from 'vitest'
import { BufferGeometry, Group, Mesh, MeshBasicMaterial, Texture } from 'three'
import { DEFAULT_CACHE_BYTES, DetailCache, disposeObject } from './detail-cache'

describe('DetailCache', () => {
  it('defaults to a 150 MB cap', () => {
    expect(DEFAULT_CACHE_BYTES).toBe(150 * 1024 * 1024)
  })

  it('evicts least recently used first and disposes evicted values', () => {
    const dispose = vi.fn()
    const cache = new DetailCache<string>(100, dispose)
    cache.set('a', 'A', 40)
    cache.set('b', 'B', 40)
    cache.get('a') // b is now least recently used
    cache.set('c', 'C', 40)
    expect(cache.keys()).toEqual(['a', 'c'])
    expect(dispose).toHaveBeenCalledTimes(1)
    expect(dispose).toHaveBeenCalledWith('B')
    expect(cache.get('b')).toBeUndefined()
    expect(cache.totalBytes).toBe(80)
  })

  it('stays under the byte cap and keeps a single oversized newest entry', () => {
    const dispose = vi.fn()
    const cache = new DetailCache<string>(100, dispose)
    cache.set('a', 'A', 60)
    cache.set('b', 'B', 60)
    expect(cache.keys()).toEqual(['b'])
    cache.set('big', 'BIG', 500)
    expect(cache.keys()).toEqual(['big'])
    expect(dispose).toHaveBeenCalledTimes(2)
  })
})

describe('disposeObject', () => {
  it('disposes geometry, materials and textures', () => {
    const geometry = new BufferGeometry()
    const texture = new Texture()
    const material = new MeshBasicMaterial({ map: texture })
    const group = new Group()
    group.add(new Mesh(geometry, material))
    const g = vi.spyOn(geometry, 'dispose')
    const m = vi.spyOn(material, 'dispose')
    const t = vi.spyOn(texture, 'dispose')
    disposeObject(group)
    expect(g).toHaveBeenCalledOnce()
    expect(m).toHaveBeenCalledOnce()
    expect(t).toHaveBeenCalledOnce()
  })
})

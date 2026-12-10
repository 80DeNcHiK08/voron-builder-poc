import { applyKit, type BuildFile, type Catalog } from '@voron-builder/core'
import { create } from 'zustand'
import { emptyBuild } from './build-io'

/** Picks a kit and follows it, or clears the kit (the rest of the build stays). */
export function withKit(build: BuildFile, catalog: Catalog, kitId: string | null): BuildFile {
  const kit = catalog.kits.find((k) => k.id === kitId)
  return kit ? applyKit(build, kit, catalog) : { ...build, kit: null }
}

export function withChoice(build: BuildFile, group: string, choice: string): BuildFile {
  return { ...build, choices: { ...build.choices, [group]: choice } }
}

export function withMod(build: BuildFile, catalog: Catalog, id: string, on: boolean): BuildFile {
  const rest = build.mods.filter((m) => m.id !== id)
  const mod = catalog.mods.find((m) => m.id === id)
  return { ...build, mods: on && mod ? [...rest, { id, version: mod.version }] : rest }
}

interface SelectionState {
  build: BuildFile
  set: (build: BuildFile) => void
  update: (change: (build: BuildFile) => BuildFile) => void
  reset: () => void
}

export const useSelection = create<SelectionState>((set) => ({
  build: emptyBuild(),
  set: (build) => set({ build }),
  update: (change) => set((state) => ({ build: change(state.build) })),
  reset: () => set({ build: emptyBuild() }),
}))

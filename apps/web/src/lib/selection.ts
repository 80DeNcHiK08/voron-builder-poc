import { create } from 'zustand'

interface SelectionState {
  selected: string[]
  toggle: (id: string) => void
  set: (selected: string[]) => void
  reset: () => void
}

export const useSelection = create<SelectionState>((set) => ({
  selected: [],
  toggle: (id) =>
    set((state) => ({
      selected: state.selected.includes(id)
        ? state.selected.filter((x) => x !== id)
        : [...state.selected, id],
    })),
  set: (selected) => set({ selected }),
  reset: () => set({ selected: [] }),
}))

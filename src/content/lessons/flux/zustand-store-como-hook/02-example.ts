import { create } from 'zustand'

type OsoState = {
  osos: number
  aumentar: () => void
  reiniciar: () => void
}

export const useOsoStore = create<OsoState>((set) => ({
  osos: 0,
  aumentar: () => set((state) => ({ osos: state.osos + 1 })),
  reiniciar: () => set({ osos: 0 }),
}))

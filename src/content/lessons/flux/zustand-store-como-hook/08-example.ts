const crearPeces = (set) => ({
  peces: 0,
  pescar: () => set((s) => ({ peces: s.peces + 1 })),
})
const crearOsos = (set) => ({
  osos: 0,
  cazar: () => set((s) => ({ osos: s.osos + 1 })),
})

export const useStore = create((...a) => ({
  ...crearPeces(...a),
  ...crearOsos(...a),
}))

import { create } from 'zustand'

const crearAuth = (set, get) => ({
  usuario: null,
  entrar: (u) => set({ usuario: u }),
  salir: () => set({ usuario: null }),
})

const crearCarrito = (set, get) => ({
  lineas: [],
  anadir: (l) => set((s) => ({ lineas: [...s.lineas, l] })),
})

export const useTienda = create((...a) => ({
  ...crearAuth(...a),
  ...crearCarrito(...a),
}))

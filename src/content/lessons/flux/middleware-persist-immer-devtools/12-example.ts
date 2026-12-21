import type { StateCreator } from 'zustand'

// el mutador de immer declarado a mano: sin esto, set no acepta el borrador
type ConImmer = [['zustand/immer', never]]

const crearCarrito: StateCreator<Carrito, ConImmer, [], Carrito> = (set) => ({
  lineas: [],
  anadir: (l) => set((s) => { s.lineas.push(l) }),
})

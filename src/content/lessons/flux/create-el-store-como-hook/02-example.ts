import { create } from 'zustand'

type Linea = { sku: string; cantidad: number }

type Carrito = {
  lineas: Linea[]
  cupon: string | null
  anadir: (l: Linea) => void
  aplicarCupon: (codigo: string) => void
}

export const useCarrito = create<Carrito>()((set, get) => ({
  lineas: [],
  cupon: null,
  anadir: (l) => set((s) => ({ lineas: [...s.lineas, l] })),
  aplicarCupon: (codigo) => {
    if (get().lineas.length === 0) return   // lee el estado vigente, no uno capturado
    set({ cupon: codigo })
  },
}))

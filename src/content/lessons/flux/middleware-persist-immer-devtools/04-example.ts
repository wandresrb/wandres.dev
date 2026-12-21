import { create } from 'zustand'
import { devtools, persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

export const useCarrito = create<Carrito>()(
  devtools(
    persist(
      immer((set) => ({
        lineas: [],
        anadir: (l) => set((s) => { s.lineas.push(l) }),   // borrador de immer
      })),
      { name: 'carrito', storage: createJSONStorage(() => localStorage) },
    ),
    { name: 'carrito', enabled: import.meta.env.DEV },
  ),
)

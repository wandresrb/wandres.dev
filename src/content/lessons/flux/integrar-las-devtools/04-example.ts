import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export const useCarrito = create(
  devtools(
    (set) => ({
      items: [],
      anadir: (item) =>
        set((s) => ({ items: [...s.items, item] }), false, 'carrito/anadir'),
      vaciar: () => set({ items: [] }, false, 'carrito/vaciar'),
    }),
    { name: 'carrito', enabled: import.meta.env.DEV },
  ),
)

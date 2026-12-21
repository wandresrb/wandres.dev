import { createWithEqualityFn } from 'zustand/traditional'
import { shallow } from 'zustand/shallow'

export const useCarrito = createWithEqualityFn<Carrito>()(
  (set) => ({ /* estado y acciones */ }),
  shallow,   // igualdad por defecto para todos los selectores de este store
)

import { atom, computed } from 'nanostores'

export const lineas = atom<Array<{ precio: number; cantidad: number }>>([])
export const iva = atom(0.21)

export const total = computed([lineas, iva], (items, tasa) => {
  const base = items.reduce((suma, l) => suma + l.precio * l.cantidad, 0)
  return base * (1 + tasa)
})

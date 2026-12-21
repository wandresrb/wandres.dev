// mismo modulo importable desde una isla, desde el servidor o desde una prueba
import { atom, computed } from 'nanostores'

export const lineas = atom<Array<{ precio: number; cantidad: number }>>([])
export const unidades = computed(lineas, (items) =>
  items.reduce((suma, l) => suma + l.cantidad, 0),
)

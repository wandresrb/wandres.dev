import { atom } from 'jotai'

const celsiusAtom = atom(20)

// derivado de lectura y escritura: leer da fahrenheit, escribir vuelve a celsius
const fahrenheitAtom = atom(
  (get) => get(celsiusAtom) * 9 / 5 + 32,
  (_get, set, nuevoF: number) => set(celsiusAtom, (nuevoF - 32) * 5 / 9),
)

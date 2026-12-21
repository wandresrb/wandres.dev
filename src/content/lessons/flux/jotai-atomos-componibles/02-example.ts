import { atom } from 'jotai'

export const contadorAtom = atom(0)                              // primitivo
export const dobleAtom = atom((get) => get(contadorAtom) * 2)    // derivado de solo lectura
export const parAtom = atom((get) => get(contadorAtom) % 2 === 0)

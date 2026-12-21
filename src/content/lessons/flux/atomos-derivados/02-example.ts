import { atom } from 'jotai'

const precioAtom = atom(100)
const cantidadAtom = atom(2)
const descuentoAtom = atom(0)

const subtotalAtom = atom((get) => get(precioAtom) * get(cantidadAtom))
const baseAtom = atom((get) => get(subtotalAtom) * (1 - get(descuentoAtom)))
const ivaAtom = atom((get) => get(baseAtom) * 0.21)
const totalAtom = atom((get) => get(baseAtom) + get(ivaAtom))

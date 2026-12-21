import { atom } from 'jotai'

const precioAtom = atom(100)
const cantidadAtom = atom(2)

// atomo derivado: no guarda valor, se recomputa cuando precio o cantidad cambian
const subtotalAtom = atom((get) => get(precioAtom) * get(cantidadAtom))

// la derivacion encadena: los impuestos dependen del subtotal, que depende de dos atomos
const ivaAtom = atom((get) => get(subtotalAtom) * 0.21)
const totalAtom = atom((get) => get(subtotalAtom) + get(ivaAtom))

import { atom } from 'jotai'

// esto es una definicion, no un contenedor: no hay ningun cero guardado aqui
export const contadorAtom = atom(0)

// la identidad del objeto ES la clave: dos llamadas producen dos atomos distintos
const a = atom(0)
const b = atom(0)
// a !== b, aunque su valor inicial coincida

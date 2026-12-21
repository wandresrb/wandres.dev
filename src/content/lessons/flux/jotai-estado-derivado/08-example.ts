import { atom } from 'jotai'
import { atomFamily } from 'jotai/utils'

// un atomo primitivo independiente por cada id de celda
const celdaAtom = atomFamily((id: string) => atom(''))

// una celda calculada es un atomo derivado que lee otras celdas por su id
const celdaCalculadaAtom = atomFamily((id: string) =>
  atom((get) => evaluarFormula(get(celdaAtom(id)))),
)

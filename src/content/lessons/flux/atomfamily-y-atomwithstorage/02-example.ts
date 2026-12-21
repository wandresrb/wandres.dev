import { atom } from 'jotai'
import { atomFamily } from 'jotai/utils'

const celdaAtom = atomFamily((id: string) => atom(''))

// la fabrica puede producir derivados: cada celda calculada lee otras por su id
const celdaCalculadaAtom = atomFamily((id: string) =>
  atom((get) => evaluarFormula(get(celdaAtom(id)))),
)

// claves compuestas: hace falta un comparador porque la identidad de objeto no sirve
const puntoAtom = atomFamily(
  ({ fila, col }: { fila: number; col: number }) => atom(0),
  (a, b) => a.fila === b.fila && a.col === b.col,
)

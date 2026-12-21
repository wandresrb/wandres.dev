import { atomWithStorage, selectAtom } from 'jotai/utils'

export const preferenciasAtom = atomWithStorage('prefs', { tema: 'oscuro', idioma: 'es' })
export const temaAtom = selectAtom(preferenciasAtom, (p) => p.tema)

import { atomWithStorage, createJSONStorage } from 'jotai/utils'

export const preferenciasAtom = atomWithStorage('prefs', {
  tema: 'oscuro',
  idioma: 'es',
})

// el almacen es intercambiable: sesion en lugar de local, o cualquier otro backend
export const borradorAtom = atomWithStorage(
  'borrador',
  '',
  createJSONStorage(() => sessionStorage),
)

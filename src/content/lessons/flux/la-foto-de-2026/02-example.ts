// Primero clasifica cada porcion de estado; la libreria es lo ultimo que decides.
type Clase = 'servidor' | 'local' | 'clienteSimple' | 'derivado' | 'imperativo'

function herramienta(clase: Clase): string {
  switch (clase) {
    case 'servidor':      return 'TanStack Query, no un store'
    case 'local':         return 'useState o useReducer'
    case 'clienteSimple': return 'Zustand'
    case 'derivado':      return 'Jotai'
    case 'imperativo':    return 'Valtio'
  }
}

type Clase = 'servidor' | 'url' | 'local' | 'global' | 'derivado'

function herramienta(clase: Clase, equipoGrande: boolean): string {
  switch (clase) {
    case 'servidor': return 'TanStack Query'
    case 'url':      return 'router o nuqs'
    case 'local':    return 'useState'
    case 'derivado': return 'Jotai'
    case 'global':   return equipoGrande ? 'Redux Toolkit' : 'Zustand'
  }
}

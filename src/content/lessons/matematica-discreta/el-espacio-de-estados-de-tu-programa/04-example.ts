type Peticion =
  | { fase: 'inactiva' }
  | { fase: 'cargando' }
  | { fase: 'error'; causa: 'red' | 'auth' }
  | { fase: 'lista'; datos: 'vacio' | 'lleno' }
// 1 + 1 + 2 + 2 = 6 valores distintos

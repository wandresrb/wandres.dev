// Un mapa de arquitectura de estado cabe en cuatro campos, en cualquier stack.
type MapaDeEstado = {
  verdad: string   // donde vive el dato y quien es su dueno unico
  escritura: string // que mecanismo estrecho puede cambiarlo
  efectos: string  // donde se aisla lo impuro: red, tiempo, aleatoriedad
  lectura: string  // como deriva y como se entera la vista
}

const ngrx: MapaDeEstado = {
  verdad: 'store unico inyectado',
  escritura: 'dispatch de acciones hacia reducers puros',
  efectos: 'createEffect sobre el stream de acciones',
  lectura: 'selectores memoizados como observable o signal',
}

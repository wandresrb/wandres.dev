// Redux: la misma forma, con la segunda mitad amputada
type Accion =
  | { type: 'incrementar' }
  | { type: 'pedirDato' }
  | { type: 'datoRecibido'; texto: string }

function reducer(estado: Estado = inicial, accion: Accion): Estado {
  switch (accion.type) {
    case 'incrementar':
      return { ...estado, cuenta: estado.cuenta + 1 }
    case 'pedirDato':
      return { ...estado, cargando: true }
    case 'datoRecibido':
      return { ...estado, cargando: false, hecho: accion.texto }
    default:
      return estado
  }
}

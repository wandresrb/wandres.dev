type Estado = 'inactivo' | 'cargando' | 'listo' | 'fallo'
type Evento = { type: 'PEDIR' } | { type: 'RESOLVER' } | { type: 'RECHAZAR' } | { type: 'REINTENTAR' }

function imposible(x: never): never {
  throw new Error(`estado no cubierto: ${String(x)}`)
}

export function transicion(estado: Estado, evento: Evento): Estado {
  switch (estado) {
    case 'inactivo':  return evento.type === 'PEDIR' ? 'cargando' : estado
    case 'cargando':  return evento.type === 'RESOLVER' ? 'listo' : evento.type === 'RECHAZAR' ? 'fallo' : estado
    case 'listo':     return evento.type === 'PEDIR' ? 'cargando' : estado
    case 'fallo':     return evento.type === 'REINTENTAR' ? 'cargando' : estado
    default:          return imposible(estado)
  }
}

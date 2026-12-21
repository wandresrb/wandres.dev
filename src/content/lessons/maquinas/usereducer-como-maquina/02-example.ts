type Estado =
  | { status: 'inactivo' }
  | { status: 'cargando'; intento: number }
  | { status: 'listo'; datos: string[] }
  | { status: 'fallo'; error: string; intento: number }

type Evento =
  | { type: 'PEDIR' }
  | { type: 'RESUELTO'; datos: string[] }
  | { type: 'FALLADO'; error: string }
  | { type: 'REINTENTAR' }

export function reducer(estado: Estado, evento: Evento): Estado {
  switch (estado.status) {
    case 'inactivo':
      return evento.type === 'PEDIR' ? { status: 'cargando', intento: 1 } : estado
    case 'cargando':
      if (evento.type === 'RESUELTO') return { status: 'listo', datos: evento.datos }
      if (evento.type === 'FALLADO') return { status: 'fallo', error: evento.error, intento: estado.intento }
      return estado
    case 'listo':
      return evento.type === 'PEDIR' ? { status: 'cargando', intento: 1 } : estado
    case 'fallo':
      return evento.type === 'REINTENTAR' && estado.intento < 3
        ? { status: 'cargando', intento: estado.intento + 1 }   // guarda dentro de la transicion
        : estado
  }
}

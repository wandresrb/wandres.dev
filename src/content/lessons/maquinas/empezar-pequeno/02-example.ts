type Estado = 'inactivo' | 'cargando' | 'exito' | 'error'
type Evento = 'PEDIR' | 'OK' | 'FALLO' | 'REINTENTAR'

const transiciones: Record<Estado, Partial<Record<Evento, Estado>>> = {
  inactivo: { PEDIR: 'cargando' },
  cargando: { OK: 'exito', FALLO: 'error' },
  exito:    {},                                  // estado final, sin salidas
  error:    { REINTENTAR: 'cargando' },
}

// Funcion de transicion pura: sin efectos, testeable en aislamiento.
function transitar(estado: Estado, evento: Evento): Estado {
  return transiciones[estado][evento] ?? estado  // evento ilegal: no cambia
}

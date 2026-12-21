type Tabla = Record<Estado, Partial<Record<Evento['type'], Estado>>>

export const tabla = {
  inactivo: { PEDIR: 'cargando' },
  cargando: { RESOLVER: 'listo', RECHAZAR: 'fallo' },
  listo:    { PEDIR: 'cargando' },
  fallo:    { REINTENTAR: 'cargando' },
} satisfies Tabla

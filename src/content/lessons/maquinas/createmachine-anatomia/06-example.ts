const datos = createMachine({
  id: 'datos',
  initial: 'inactivo',
  states: {
    inactivo: {
      on: { CARGAR: 'cargando' },
    },
    cargando: {
      on: {
        EXITO: 'exito',
        ERROR: 'fallo',
      },
    },
    exito: {
      on: { CARGAR: 'cargando' },
    },
    fallo: {
      on: { REINTENTAR: 'cargando' },
    },
  },
})

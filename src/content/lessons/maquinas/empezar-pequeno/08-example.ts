// La tabla a mano se traduce casi 1 a 1 a XState v5.
createMachine({
  initial: 'inactivo',
  states: {
    inactivo: { on: { PEDIR: 'cargando' } },
    cargando: { on: { OK: 'exito', FALLO: 'error' } },
    exito:    {},
    error:    { on: { REINTENTAR: 'cargando' } },
  },
})

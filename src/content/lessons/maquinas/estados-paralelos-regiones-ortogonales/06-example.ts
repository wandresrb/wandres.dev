verificacion: {
  type: 'parallel',
  states: {
    correo: {
      initial: 'pendiente',
      states: {
        pendiente: { on: { CORREO_OK: 'listo' } },
        listo: { type: 'final' },
      },
    },
    telefono: {
      initial: 'pendiente',
      states: {
        pendiente: { on: { SMS_OK: 'listo' } },
        listo: { type: 'final' },
      },
    },
  },
  onDone: 'verificado',   // solo cuando AMBAS regiones han terminado
}

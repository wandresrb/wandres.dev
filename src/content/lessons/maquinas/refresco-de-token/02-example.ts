autenticado: {
  after: { ANTES_DE_CADUCAR: 'refrescando' },
  on: {
    RENOVAR: 'refrescando',
    SALIR: 'anonimo',
  },
},
refrescando: {
  // No se declara RENOVAR: volver a entrar aqui es inexpresable.
  invoke: {
    src: 'renovar',
    onDone: { target: 'autenticado', actions: 'guardarSesion' },
    onError: [
      { target: 'expirado', guard: 'esRechazoDefinitivo' },
      { target: 'esperandoReintento' },
    ],
  },
  on: { SALIR: 'anonimo' },
},
esperandoReintento: {
  after: { ESPERA_REFRESCO: 'refrescando' },
  on: { SALIR: 'anonimo' },
},

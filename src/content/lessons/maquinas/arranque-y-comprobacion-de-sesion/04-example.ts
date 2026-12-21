comprobando: {
  initial: 'silencioso',
  invoke: {
    src: 'restaurar',
    onDone: [
      { target: 'autenticado', guard: 'haySesion', actions: 'guardarSesion' },
      { target: 'anonimo' },
    ],
    onError: 'anonimo',
  },
  after: { LIMITE_ARRANQUE: 'degradado' },
  states: {
    silencioso: { after: { UMBRAL_VISIBLE: 'visible' } },
    visible: {},
  },
},
degradado: {
  on: { REINTENTAR: 'comprobando', ENTRAR: 'autenticando' },
},

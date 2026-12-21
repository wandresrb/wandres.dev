autenticado: {
  on: {
    SALIR: 'cerrando',
    CREDENCIAL_RECHAZADA: 'expirado',
    INACTIVIDAD: 'expirado',
  },
},
cerrando: {
  invoke: {
    src: 'revocar',
    onDone: 'anonimo',
    onError: 'anonimo',
  },
  after: { LIMITE_CIERRE: 'anonimo' },
},
anonimo: {
  entry: ['olvidarTodo', 'vaciarCacheDeDatos', 'cerrarCanalesVivos'],
  on: { ENTRAR: 'autenticando' },
},
expirado: {
  entry: ['olvidarCredencial', 'invalidarDatosPrivados', 'anotarMotivo'],
  on: { ENTRAR: 'autenticando', DESCARTAR: 'anonimo' },
},

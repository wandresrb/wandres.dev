refrescando: {
  invoke: {
    src: 'renovar',
    onDone: { target: 'autenticado', actions: 'guardarSesion' },
    onError: 'expirado',
  },
  on: { SALIR: 'cerrando' },   // salir de aqui detiene el actor invocado
},

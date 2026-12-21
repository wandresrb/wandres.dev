cargando: {
  entry: 'iniciarBarra',
  after: { 5000: 'timeout' },
  invoke: { src: 'descargar' },
  on: {
    // 1. Sin objetivo: actualiza context y NO reinicia after ni invoke.
    PROGRESO: { actions: 'anotarProgreso' },

    // 2. Autotransicion interna: mismo estado, sin exit ni entry.
    LATIDO: { target: 'cargando' },

    // 3. Autotransicion externa: sale y vuelve a entrar.
    //    Se reejecutan entry y exit, y se reinician after e invoke.
    REINTENTAR: { target: 'cargando', reenter: true },
  },
}

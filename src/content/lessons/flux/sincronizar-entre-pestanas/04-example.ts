// Eleccion de lider: el bloqueo se mantiene mientras la pestana viva.
navigator.locks.request('lider-app', { mode: 'exclusive' }, async () => {
  store.dispatch(sesion.liderazgoAsumido())
  await new Promise(() => {}) // no resolver nunca: soltar el bloqueo al cerrarse
})

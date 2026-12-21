// mismo store, cero vista: la trazabilidad es util aunque no haya pantalla
const store = createStore(contador)

// el suscriptor ahora es un registro, no un nodo del dom
store.subscribe(() => {
  console.log(new Date().toISOString(), 'estado', store.getState())
})

process.on('SIGUSR2', () => store.dispatch({ type: 'incrementar' }))

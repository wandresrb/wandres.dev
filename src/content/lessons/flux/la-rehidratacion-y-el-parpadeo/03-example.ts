// Redux: la compuerta acepta un contenido de espera y una llamada al terminar.
const raiz = h(Provider, { store }, [
  h(PersistGate, { persistor, loading: null }, [h(App)]),
])

// El equivalente sin compuerta: observar el estado del persistor a mano.
persistor.subscribe(() => {
  const { bootstrapped } = persistor.getState()
  if (bootstrapped) marcarListo()
})

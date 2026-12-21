const store = createStore(reducer)

const estado = store.getState()                 // leer el arbol actual
const cancelar = store.subscribe(() => {         // registrar un oyente
  console.log('algo cambio:', store.getState())
})
store.dispatch({ type: 'contador/incrementado' }) // disparar un cambio
cancelar()                                        // dejar de escuchar

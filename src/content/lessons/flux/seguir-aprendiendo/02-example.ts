// Reescribe estas dos piezas de memoria antes de leer el original.
// Si te salen, has entendido el nucleo entero.
const compose = (...fns) => fns.reduce((a, b) => (...args) => a(b(...args)))

function applyMiddleware(...middlewares) {
  return (crear) => (reducer, inicial) => {
    const store = crear(reducer, inicial)
    let dispatch = () => { throw new Error('despacho durante la construccion') }
    const api = { getState: store.getState, dispatch: (a, ...r) => dispatch(a, ...r) }
    const cadena = middlewares.map((m) => m(api))
    dispatch = compose(...cadena)(store.dispatch)
    return { ...store, dispatch }
  }
}

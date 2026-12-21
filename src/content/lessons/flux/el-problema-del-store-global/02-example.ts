// La esencia del store de Redux, sin adornos.
function crearStore(reducer, estadoInicial) {
  let estado = estadoInicial
  const oyentes = new Set()

  return {
    getState: () => estado,
    subscribe(fn) {
      oyentes.add(fn)
      return () => oyentes.delete(fn)
    },
    dispatch(accion) {
      estado = reducer(estado, accion) // una referencia nueva de raiz
      oyentes.forEach((fn) => fn())    // broadcast: sin filtro ni argumentos
      return accion
    },
  }
}

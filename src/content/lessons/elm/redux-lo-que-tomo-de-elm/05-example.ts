// El hueco se rellena interceptando el despachador
const thunk = (store) => (next) => (accion) =>
  typeof accion === 'function' ? accion(store.dispatch, store.getState) : next(accion)

// A partir de aqui, una accion puede no ser un dato
const pedirDato = () => async (dispatch, getState) => {
  dispatch({ type: 'pedirDato' })
  const texto = await fetch('/api/hecho').then((r) => r.text())
  dispatch({ type: 'datoRecibido', texto })
}

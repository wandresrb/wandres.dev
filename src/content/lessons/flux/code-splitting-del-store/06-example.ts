// Precarga de una rama que aun no existe: se guarda y se aplica al inyectar
const pendiente = window.__ESTADO__?.admin

function inyectarAdmin() {
  const inyectado = rootReducer.inject(adminSlice)
  if (pendiente) store.dispatch(adminSlice.actions.hidratar(pendiente))
  return inyectado
}

// Retirada de una rama: sustituir por un reducer que devuelve indefinido
function retirar(clave: string) {
  reducers[clave] = () => undefined
  store.replaceReducer(combineReducers(reducers))
  delete reducers[clave]
}

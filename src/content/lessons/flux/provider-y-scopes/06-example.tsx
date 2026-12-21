import { Provider, createStore } from 'jotai'

export function renderizarPeticion(datosDeSesion: Sesion) {
  const store = createStore()
  store.set(sesionAtom, datosDeSesion)   // siembra explicita, aislada por peticion
  return (
    <Provider store={store}>
      <App />
    </Provider>
  )
}

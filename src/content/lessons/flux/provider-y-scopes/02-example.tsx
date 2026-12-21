import { Provider, createStore } from 'jotai'

// un store explicito es un objeto con get, set y sub: se puede usar fuera de React
const store = createStore()
store.set(temaAtom, 'claro')
console.log(store.get(temaAtom))

function App() {
  return (
    <Provider store={store}>
      <Contenido />
    </Provider>
  )
}

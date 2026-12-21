// TCA TestStore: cada cambio de estado y cada efecto se afirman
let store = TestStore(initialState: Feature.State()) { Feature() }
await store.send(.pedir) {
  $0.cargando = true          // si el estado no queda asi, el test falla
}
await store.receive(.recibido(datos)) {
  $0.cargando = false
  $0.datos = datos            // un efecto sin afirmar tambien hace fallar el test
}

// Arista, no nodo: exhaustividad reducida porque el hijo ya tiene sus tests
let store = TestStore(initialState: AppFeature.State(ruta: .init([.detalle(.init(id: id))]))) {
  AppFeature()
}
store.exhaustivity = .off(showSkippedAssertions: true)

await store.send(\.ruta[id: 0].detalle.delegate.borro)
store.assert { $0.ruta.removeLast() }

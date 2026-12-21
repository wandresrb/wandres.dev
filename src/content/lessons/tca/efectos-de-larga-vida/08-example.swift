let (stream, continuation) = AsyncStream.makeStream(of: Posicion.self)
let store = TestStore(initialState: Mapa.State()) {
  Mapa()
} withDependencies: {
  $0.ubicacion.actualizaciones = { stream }
}

await store.send(.alAparecer)
continuation.yield(Posicion(lat: 40.4, lon: -3.7))
await store.receive(\.nuevaPosicion) { $0.posicion = Posicion(lat: 40.4, lon: -3.7) }
await store.send(.alDesaparecer)

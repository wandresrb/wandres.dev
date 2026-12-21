let store = TestStore(initialState: Alta.State()) {
  Alta()
} withDependencies: {
  $0.continuousClock = ImmediateClock()
}

await store.send(.continuar)
await store.receive(\.validado) { $0.paso = .credenciales }
// El sueno de 800 ms del reducer no ha costado nada

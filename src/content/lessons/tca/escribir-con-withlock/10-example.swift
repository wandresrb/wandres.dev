let usuario = Shared(value: Usuario(nombre: "Ada", plan: .gratuito))
let store = TestStore(initialState: Ajustes.State(usuario: usuario)) {
  Ajustes()
}

usuario.withLock { $0.plan = .profesional }        // escribe otro, desde fuera
await store.send(.aparecio) {
  $0.seccionesVisibles = .todas                     // la reacción propia sí se afirma
}

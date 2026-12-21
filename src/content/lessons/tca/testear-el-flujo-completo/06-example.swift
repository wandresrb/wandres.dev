store.exhaustivity = .off(showSkippedAssertions: true)

await store.send(.iniciarSesionPulsado)
await store.receive(\.sesionAbierta) {
  $0.usuario = .demo               // solo se afirma lo que sostiene la tesis
}

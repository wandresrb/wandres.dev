await store.send(.editarTocado) {
  $0.edicion = Edicion.State(texto: "borrador")
}
await store.send(.edicion(.presented(.textoCambio("final")))) {
  $0.edicion?.texto = "final"
}
await store.send(.edicion(.dismiss)) {
  $0.edicion = nil
}

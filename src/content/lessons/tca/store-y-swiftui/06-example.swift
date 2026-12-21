.task { await store.send(.alAparecer).finish() }
// ...
Button("Borrar") {
  store.send(.borrarPulsado, animation: .default)
}

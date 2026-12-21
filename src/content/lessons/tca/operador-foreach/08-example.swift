await store.send(.filas(.element(id: id, action: .tick))) {
  $0.filas[id: id]?.segundos = 1
}
await store.send(.filas(.element(id: id, action: .delegate(.pidioBorrarse)))) {
  $0.filas.remove(id: id)
}

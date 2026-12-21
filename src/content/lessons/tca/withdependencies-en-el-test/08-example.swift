} withDependencies: {
  $0.uuid = .incrementing
}
// ...
await store.send(.anadirPulsado) {
  $0.items.append(Item(id: UUID(0), texto: ""))
}

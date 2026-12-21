let store = TestStore(initialState: Lista.State()) {
  Lista()
} withDependencies: {
  $0.uuid = .incrementing        // 0, 1, 2... en vez de identidades al azar
  $0.date = .constant(Date(timeIntervalSince1970: 0))
}

await store.send(.anadirPulsado) {
  $0.filas.append(Fila.State(id: UUID(0)))   // literal exacto, no aproximación
  $0.creadaEn = Date(timeIntervalSince1970: 0)
}

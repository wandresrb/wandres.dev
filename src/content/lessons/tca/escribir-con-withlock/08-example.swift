await store.send(.planMejorado) {
  $0.$usuario.withLock {
    $0.plan = .profesional
    $0.creditos += 100
  }
}

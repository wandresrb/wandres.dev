// El valor compartido cambió sin que este store enviara nada
store.assert {
  $0.$sesion.withLock { $0 = nil }
}

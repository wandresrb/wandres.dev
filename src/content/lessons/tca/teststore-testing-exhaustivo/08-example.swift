await store.send(.incrementar) {
  // a propósito vacía: deja que el test te corrija
}
// El TestStore falla y muestra:
//   − $0.cuenta = 0
//   + $0.cuenta = 1

function testStore<S, A>(reducer: Reducer<S, A>, initial: S) {
  let state = structuredClone(initial)
  const pendientes: A[] = []
  return {
    send(action: A, cambio: (s: S) => void) {
      const esperado = structuredClone(state); cambio(esperado)
      const [siguiente, efecto] = reducer(state, action)
      assertDeepEqual(siguiente, esperado)        // 1. el cambio, completo
      state = siguiente
      interpret(efecto, a => pendientes.push(a), new Map())
    },
    finish() {
      if (pendientes.length) throw new Error('Efectos sin consumir')  // 2. nada pendiente
    },
  }
}

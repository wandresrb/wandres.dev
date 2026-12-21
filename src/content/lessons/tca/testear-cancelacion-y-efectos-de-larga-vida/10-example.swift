let limpiezas = LockIsolated(0)
continuacion.onTermination = { _ in limpiezas.withValue { $0 += 1 } }
// ...
await store.send(.desaparecer)
#expect(limpiezas.value == 1)

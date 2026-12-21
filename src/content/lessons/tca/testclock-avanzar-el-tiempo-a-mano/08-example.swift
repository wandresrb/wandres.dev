await store.send(.cargar)
await store.receive(\.intentoFallido) { $0.intentos = 1 }
await clock.advance(by: .seconds(1))
await store.receive(\.intentoFallido) { $0.intentos = 2 }
await clock.advance(by: .seconds(2))
await store.receive(\.intentoFallido) { $0.intentos = 3 }
await clock.advance(by: .seconds(4))
await store.receive(\.abandonado) { $0.error = .agotado }

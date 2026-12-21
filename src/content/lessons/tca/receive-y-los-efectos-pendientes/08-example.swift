let tarea = await store.send(.iniciar)
await reloj.advance(by: .seconds(1))
await store.receive(\.tick) { $0.segundos = 1 }
await tarea.cancel()             // cierra el efecto sin pasar por el reducer

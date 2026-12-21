// El mismo caso con el reloj en la mano
await store.send(.consultaCambiada("swift")) { $0.consulta = "swift" }
await clock.advance(by: .milliseconds(299))   // aqui no debe ocurrir nada
await clock.advance(by: .milliseconds(1))     // aqui si
await store.receive(\.respuesta) { $0.resultados = [.demo] }

let clock = TestClock()

await clock.advance(by: .seconds(1))   // salto relativo
await clock.advance(to: .init(offset: .seconds(5)))  // salto absoluto
await clock.run()                      // agota todas las suspensiones pendientes

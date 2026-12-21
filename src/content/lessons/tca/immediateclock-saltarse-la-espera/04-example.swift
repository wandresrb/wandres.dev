let clock = ImmediateClock()
let inicio = clock.now
try await clock.sleep(for: .seconds(3))   // devuelve el control enseguida
let transcurrido = clock.now - inicio     // y sin embargo vale tres segundos

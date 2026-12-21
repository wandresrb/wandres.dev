let inicio = clock.now
try await clock.sleep(for: .milliseconds(300))
let transcurrido = clock.now - inicio

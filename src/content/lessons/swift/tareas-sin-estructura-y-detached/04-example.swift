let t = Task { try await calcular() }
let valor = try await t.value      // esperar y recoger el error
t.cancel()                         // cancelar

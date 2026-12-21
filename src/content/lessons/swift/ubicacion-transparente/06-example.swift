let ref = try Termostato.resolve(id: identidad, using: sistema)
try await ref.ajustar(a: 19.5)          // puede ser una llamada local
let actual = try await ref.lectura      // o un viaje de ida y vuelta por la red

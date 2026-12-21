do { modelo.datos = try await cargar() }
catch is CancellationError { }                 // silencio deliberado
catch { modelo.error = error }

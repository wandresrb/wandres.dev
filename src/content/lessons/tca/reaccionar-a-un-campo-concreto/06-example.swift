// Binding legitimo: el usuario esta editando un valor
case .binding(\.nombre):
  return .none

// Mal olor: el gesto significa mucho mas que escribir un valor
case .binding(\.modoAvanzado):
  return .run { _ in await self.migrador.reconstruirIndice() }

// Mejor: el suceso tiene nombre y la traza lo cuenta
case .modoAvanzadoActivado:
  state.modoAvanzado = true
  return .run { _ in await self.migrador.reconstruirIndice() }

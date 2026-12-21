case .confirmarPulsado:
  guard state.puedeConfirmarse else { return .none }
  state.envio = .enviando
  return .run { [pedido = state.lineas] send in
    await send(.respuesta(Result { try await api.confirmar(pedido) }))
  }

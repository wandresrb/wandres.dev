case .continuarPulsado:
  guard state.formulario.esValido else {
    state.error = "Faltan campos"
    return .none
  }
  state.camino.append(.resumen(Resumen.State(datos: state.formulario)))
  return .none

case .comprarPulsado:
  return .run { [carrito = state.carrito] send in
    let pedido = try await api.crearPedido(carrito)
    await send(.pedidoCreado(pedido))
  }

case let .pedidoCreado(pedido):
  state.camino.append(.confirmacion(Confirmacion.State(pedido: pedido)))
  return .none

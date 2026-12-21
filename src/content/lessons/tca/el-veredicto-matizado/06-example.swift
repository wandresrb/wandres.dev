// El dominio no sabe que existe ninguna arquitectura
struct Pedido: Equatable {
  var lineas: [Linea]
  var total: Decimal { lineas.reduce(0) { $0 + $1.subtotal } }
  func validar() -> [ErrorDePedido] { ... }
}

// El reducer solo orquesta llamadas a codigo que sobrevive a cualquier migracion
case .confirmarPulsado:
  let errores = state.pedido.validar()
  guard errores.isEmpty else { state.errores = errores; return .none }
  return .run { [pedido = state.pedido] send in
    await send(.respuesta(Result { try await api.enviar(pedido) }))
  }

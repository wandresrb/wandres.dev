case .actualizarPulsado:
  state.cargando = true
  return .run { send in
    let items = try await cliente.cargarArticulos()
    await send(.datosRecibidos(items))
  }

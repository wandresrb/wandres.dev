case .actualizarPulsado:
  state.cargando = true
  return .run { send in
    let articulos = try await cliente.cargarArticulos()
    await send(.datosRecibidos(articulos))
  }

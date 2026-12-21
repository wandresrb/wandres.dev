enum Action {
  case actualizarPulsado
  case respuesta(Result<[Articulo], FalloDeCarga>)
}

case .actualizarPulsado:
  state.cargando = true
  return .run { send in
    do {
      await send(.respuesta(.success(try await cliente.cargarArticulos())))
    } catch let fallo as FalloDeCarga {
      await send(.respuesta(.failure(fallo)))
    }
  }

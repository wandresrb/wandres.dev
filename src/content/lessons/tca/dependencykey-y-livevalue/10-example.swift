@Reducer
struct Lista {
  @Dependency(\.clienteArticulos) var cliente

  // dentro de reduce:
  // return .run { send in await send(.recibidos(Result { try await cliente.cargar() })) }
}

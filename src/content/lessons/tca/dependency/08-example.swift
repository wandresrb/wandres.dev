@Dependency(\.clienteAPI) var clienteAPI
// ...
return .run { send in
  await send(.datosRecibidos(try await clienteAPI.cargarArticulos()))
}

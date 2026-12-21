return .run { send in
  let items = try await cliente.cargarArticulos()
  await send(.datosRecibidos(items))
} catch: { error, send in
  await send(.falloDeCarga(error.localizedDescription))
}

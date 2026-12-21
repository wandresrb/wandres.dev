case .guardarYRecargar:
  let borrador = state.borrador
  return .concatenate(
    .run { send in
      try await api.guardar(borrador)
      await send(.guardado)
    },
    .run { send in
      await send(.datos(try await api.cargar()))
    }
  )

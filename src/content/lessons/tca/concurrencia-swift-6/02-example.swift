case .aparecio:
  state.cargando = true
  return .run { [id = state.id] send in
    let items = try await self.api.cargar(id)
    await send(.datosRecibidos(items))
  } catch: { error, send in
    await send(.falloCarga(error.localizedDescription))
  }
  .cancellable(id: CancelID.carga, cancelInFlight: true)

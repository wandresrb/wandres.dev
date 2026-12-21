var body: some ReducerOf<Self> {
  BindingReducer()
  Reduce { state, action in
    switch action {
    case .binding(\.correo):
      state.correoValido = Validador.correo(state.correo)
      return .none

    case .binding(\.notificaciones):
      return .run { [activo = state.notificaciones] _ in
        await self.notificaciones.actualizar(activo)
      }

    case .binding(\.pais):
      state.provincia = nil
      state.provincias = []
      return .run { [pais = state.pais] send in
        await send(.provinciasLlegaron(try await self.api.provincias(pais)))
      }

    case .binding:
      return .none

    case let .provinciasLlegaron(lista):
      state.provincias = lista
      return .none
    }
  }
}

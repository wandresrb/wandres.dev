var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case let .consultaCambiada(texto):
      state.consulta = texto
      return .none
    case .buscarPulsado:
      state.cargando = true
      return .run { [consulta = state.consulta] send in
        await send(.resultadosRecibidos(Result { try await self.api.buscar(consulta) }))
      }
    case let .resultadosRecibidos(.success(items)):
      state.cargando = false
      state.items = items
      return .none
    case .resultadosRecibidos(.failure):
      state.cargando = false
      return .none
    case let .resultadoSeleccionado(id):
      state.seleccion = id
      return .none
    case .borrarPulsado:
      state.consulta = ""
      state.items = []
      return .none
    }
  }
}

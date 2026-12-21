@Reducer
struct Busqueda {
  @Dependency(\.clienteBusqueda) var cliente
  private enum CancelID { case peticion }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .buscarPulsado:
        state.cargando = true
        return .run { [consulta = state.consulta] send in
          await send(.respuesta(try await cliente.buscar(consulta)))
        }
        .cancellable(id: CancelID.peticion)

      case let .respuesta(items):
        state.cargando = false
        state.resultados = items
        return .none

      case .cancelarPulsado:
        state.cargando = false
        return .cancel(id: CancelID.peticion)
      }
    }
  }
}

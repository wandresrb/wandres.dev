@Reducer
struct Fila {
  @ObservableState
  struct State: Equatable, Identifiable {
    let id: UUID          // se fija al nacer y no cambia jamás
    var texto: String = ""
    var completada = false
  }
  enum Action { case textoCambio(String) }
}

@Reducer
struct Lista {
  @Dependency(\.uuid) var uuid

  @ObservableState
  struct State: Equatable {
    var filas: IdentifiedArrayOf<Fila.State> = []
  }
  enum Action { case anadirTocado }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .anadirTocado:
        state.filas.append(Fila.State(id: self.uuid()))
        return .none
      }
    }
  }
}

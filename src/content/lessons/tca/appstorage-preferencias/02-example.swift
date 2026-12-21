// El ritual de tres actos, antes de @Shared
@Reducer
struct Ajustes {
  @Dependency(\.userDefaults) var userDefaults

  @ObservableState
  struct State: Equatable { var tema: Tema = .sistema }

  enum Action { case aparecio, temaElegido(Tema) }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .aparecio:
        state.tema = self.userDefaults.tema()      // acto uno: cargar
        return .none
      case let .temaElegido(tema):
        state.tema = tema                           // acto dos: mutar
        return .run { _ in                          // acto tres: guardar
          await self.userDefaults.setTema(tema)
        }
      }
    }
  }
}

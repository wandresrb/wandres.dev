@Reducer
struct Ajustes {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var notificaciones = false
    var volumen = 0.5
  }

  enum Action: BindableAction {
    case binding(BindingAction<State>)
    case guardarPulsado
  }

  var body: some ReducerOf<Self> {
    BindingReducer()
    Reduce { state, action in
      switch action {
      case .binding(\.notificaciones):
        return .run { [on = state.notificaciones] _ in
          await notificaciones.actualizar(on)
        }
      case .binding:
        return .none
      case .guardarPulsado:
        return .none
      }
    }
  }
}

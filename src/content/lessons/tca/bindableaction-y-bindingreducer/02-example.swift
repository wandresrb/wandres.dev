@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var correo = ""
    var notificaciones = false
    var visibilidad: Visibilidad = .privado
  }

  enum Action: BindableAction, Equatable {
    case binding(BindingAction<State>)
    case guardarPulsado
  }

  var body: some ReducerOf<Self> {
    BindingReducer()
    Reduce { state, action in
      switch action {
      case .binding:
        return .none
      case .guardarPulsado:
        return .run { [datos = state] _ in try await api.guardar(datos) }
      }
    }
  }
}

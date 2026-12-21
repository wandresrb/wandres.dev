enum Action: BindableAction, ViewAction {
  case view(View)
  case _internal(Internal)

  enum View: BindableAction, Equatable {
    case binding(BindingAction<State>)
    case guardarPulsado
  }
  enum Internal: Equatable { case guardadoTerminado(Bool) }
}

var body: some ReducerOf<Self> {
  BindingReducer(action: \.view)
  Reduce { state, action in /* ... */ .none }
}

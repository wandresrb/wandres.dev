let logicaBase = Reduce<Contador.State, Contador.Action> { state, action in
  switch action {
  case .incrementar: state.cuenta += 1; return .none
  case .decrementar: state.cuenta -= 1; return .none
  }
}

var body: some ReducerOf<Self> {
  BindingReducer()
  logicaBase
}

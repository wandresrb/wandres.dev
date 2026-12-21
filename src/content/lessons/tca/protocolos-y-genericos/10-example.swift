var body: some ReducerOf<Self> {
  BindingReducer()
  Scope(state: \.contador, action: \.contador) { Contador() }
  Reduce { state, action in
    return .none
  }
  .ifLet(\.$destino, action: \.destino) { Destino() }
}

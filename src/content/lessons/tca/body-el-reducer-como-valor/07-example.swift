var body: some ReducerOf<Self> {
  BindingReducer()
  if depuracion {
    Reduce { state, action in
      state.trazas.append(String(describing: action))
      return .none
    }
  }
  Reduce { state, action in ... }
}

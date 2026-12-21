var body: some ReducerOf<Self> {
  BindingReducer()
  Reduce { state, action in
    // la lógica propia de esta feature
    return .none
  }
  .onChange(of: \.filtro) { _, _ in
    Reduce { state, _ in
      state.recalcular()
      return .none
    }
  }
}

var body: some ReducerOf<Self> {
  BindingReducer()
  Reduce { state, action in
    // logica propia
    return .none
  }
  .onChange(of: \.filtro) { anterior, nuevo in
    Reduce { state, _ in
      state.visibles = state.todos.filter { $0.coincide(con: nuevo) }
      return .none
    }
  }
}

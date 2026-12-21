var body: some ReducerOf<Self> {
  Scope(state: \.contador, action: \.contador) { Contador() }
  Reduce { state, action in .none }
}
._printChanges()

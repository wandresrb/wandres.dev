var body: some ReducerOf<Self> {
  Reduce { state, action in
    // ...
    return .none
  }
  .ifLet(\.$hijo, action: \.hijo) {
    Hijo()
  }
}

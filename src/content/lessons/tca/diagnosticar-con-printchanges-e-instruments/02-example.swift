var body: some ReducerOf<Self> {
  Reduce { state, action in
    // ...
    return .none
  }
  ._printChanges()          // diferencial completo, caro
  // ._printChanges(.actionLabels)   // solo el nombre del caso, mucho mas barato
}

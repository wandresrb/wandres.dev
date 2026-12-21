var body: some ReducerOf<Self> {
  Reduce { state, action in ... }
    .dependency(\.uuid, .incrementing)
    .signpost()
    .ifLet(\.$destino, action: \.destino) { Destino() }
}

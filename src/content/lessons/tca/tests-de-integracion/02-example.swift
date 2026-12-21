// El padre compone al hijo con toda corrección y aun así lo ignora
var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case .view(.fichaPulsada(let id)):
      state.destination = .detalle(Detalle.State(ficha: state.fichas[id: id]!))
      return .none
    case .destination:
      return .none          // aquí cae también el delegate del hijo, y se pierde
    }
  }
  .ifLet(\.$destination, action: \.destination) {
    Detalle()
  }
}

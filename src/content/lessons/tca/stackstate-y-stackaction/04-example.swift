var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case let .camino(.popFrom(id: id)):
      print("El usuario abandonó", state.camino[id: id] as Any)
      return .none
    case .camino:
      return .none
    }
  }
  .forEach(\.camino, action: \.camino)
}

@Reducer
struct Confirmacion {
  @Dependency(\.dismiss) var dismiss

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .hechoPulsado:
        return .run { _ in await self.dismiss() }
      // ...
      }
    }
  }
}

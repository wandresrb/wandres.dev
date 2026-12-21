@Reducer
struct Bienvenida {
  @Dependency(\.dismiss) var dismiss

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .cerrarPulsado, .ultimaPaginaVista:
        return .run { _ in await self.dismiss() }

      // ...
      }
    }
  }
}

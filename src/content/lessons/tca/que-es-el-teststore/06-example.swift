// La ceremonia de los niveles previos es la precondición del test
@Reducer
struct Feature {
  @Dependency(\.clienteAPI) var clienteAPI     // sustituible
  @Dependency(\.continuousClock) var reloj     // congelable

  var body: some ReducerOf<Self> {
    Reduce { state, action in                  // puro: estado y accion adentro
      switch action {
      case .aparecer:
        state.cargando = true
        return .run { send in                  // el efecto es un valor
          await send(.datos(try await clienteAPI.cargar()))
        }
      case let .datos(items):
        state.cargando = false
        state.items = items
        return .none
      }
    }
  }
}

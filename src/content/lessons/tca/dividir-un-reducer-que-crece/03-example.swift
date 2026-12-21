// Pasos 2 y 3: las acciones se agrupan y la logica se mueve literalmente.
@Reducer
struct Edicion {
  @ObservableState
  struct State: Equatable {
    var borrador = ""
    var validaciones: [String] = []
  }

  enum Action: Equatable {
    case borradorCambiado(String)
    case guardarPulsado
    case delegate(Delegate)

    @CasePathable
    enum Delegate: Equatable { case guardado(Articulo) }
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .borradorCambiado(texto):
        state.borrador = texto
        return .none
      case .guardarPulsado:
        return .send(.delegate(.guardado(Articulo(texto: state.borrador))))
      case .delegate:
        return .none
      }
    }
  }
}

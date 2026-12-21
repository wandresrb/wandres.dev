@Reducer
struct Fila {
  @ObservableState
  struct State: Equatable, Identifiable {
    let id: UUID
    var titulo: String
    var marcada = false
  }
  enum Action {
    case marcaAlternada
  }
  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .marcaAlternada:
        state.marcada.toggle()
        return .none
      }
    }
  }
}

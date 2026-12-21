@Reducer
struct Panel {
  @ObservableState
  struct State: Equatable {
    var cabecera = Cabecera.State()
    var fila = Fila.State(id: UUID(), titulo: "Primera")
  }
  enum Action {
    case cabecera(Cabecera.Action)
    case fila(Fila.Action)
  }
  var body: some ReducerOf<Self> {
    Scope(state: \.cabecera, action: \.cabecera) { Cabecera() }
    Scope(state: \.fila, action: \.fila) { Fila() }
  }
}

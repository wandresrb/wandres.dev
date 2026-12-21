// La versión sin composición: funciona, y no se deja partir
@Reducer
struct PanelMonolitico {
  @ObservableState
  struct State: Equatable {
    var tituloCabecera = ""
    var filaTitulo = ""
    var filaMarcada = false
  }
  enum Action {
    case tituloCambiado(String)
    case marcaAlternada
  }
  var body: some ReducerOf<Self> { Reduce { state, action in /* ... */ .none } }
}

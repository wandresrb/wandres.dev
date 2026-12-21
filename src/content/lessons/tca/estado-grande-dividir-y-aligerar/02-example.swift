@Reducer
struct Panel {
  @ObservableState
  struct State: Equatable {
    var buscador = Buscador.State()      // cambia a 60 pulsaciones por minuto
    var resultados = Resultados.State()  // cambia al llegar una respuesta
    var ajustes = Ajustes.State()        // cambia una vez al mes
  }

  var body: some ReducerOf<Self> {
    Scope(state: \.buscador, action: \.buscador) { Buscador() }
    Scope(state: \.resultados, action: \.resultados) { Resultados() }
    Scope(state: \.ajustes, action: \.ajustes) { Ajustes() }
    Reduce { state, action in
      // solo la coordinacion entre dominios vive aqui
      return .none
    }
  }
}

@Reducer
struct Busqueda {
  @ObservableState
  struct State: Equatable {
    var consulta: String = ""
    var resultados: IdentifiedArrayOf<Articulo> = []
    var pagina: Int = 1
    var haySiguientePagina: Bool = false
  }
}

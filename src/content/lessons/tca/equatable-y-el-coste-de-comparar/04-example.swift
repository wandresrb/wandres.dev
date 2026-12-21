@ObservableState
struct State: Equatable {
  var consulta: String = ""
  var articulos: IdentifiedArrayOf<Articulo> = []
  var seleccionado: Articulo.ID? = nil
}

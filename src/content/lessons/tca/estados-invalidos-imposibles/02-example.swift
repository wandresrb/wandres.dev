struct State: Equatable {
  var cargando: Bool = false
  var refrescando: Bool = false
  var articulos: [Articulo] = []
  var error: String? = nil
}

// El error aparecerá en el padre, no aquí
@ObservableState
struct State: Equatable {
  var articulos: [Articulo] = []
  var formateador: NumberFormatter = .init()
}

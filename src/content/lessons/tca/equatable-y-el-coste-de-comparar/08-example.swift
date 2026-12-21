final class Caja<Valor>: Equatable {
  let valor: Valor
  init(_ valor: Valor) { self.valor = valor }
  static func == (lhs: Caja, rhs: Caja) -> Bool { lhs === rhs }
}

@ObservableState
struct State: Equatable {
  var articuloID: Articulo.ID
  var miniatura: Caja<DatosDeImagen>?
}

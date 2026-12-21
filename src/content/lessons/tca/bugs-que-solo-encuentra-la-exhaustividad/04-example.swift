@ObservableState
struct State: Equatable {
  var mostrandoHoja = false
  var borrador = Borrador()      // vive en el padre, fuera de la hoja
  var error: String?
}

case .cerrarHojaPulsado:
  state.mostrandoHoja = false    // y nada mas
  return .none

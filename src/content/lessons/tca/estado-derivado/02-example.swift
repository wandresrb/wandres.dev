// Frágil: dos verdades para el mismo hecho
@ObservableState
struct State: Equatable {
  var lineas: IdentifiedArrayOf<Linea> = []
  var total: Decimal = 0
  var hayLineas: Bool = false
}

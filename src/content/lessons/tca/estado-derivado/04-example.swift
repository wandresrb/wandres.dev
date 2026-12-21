@ObservableState
struct State: Equatable {
  var lineas: IdentifiedArrayOf<Linea> = []

  var total: Decimal { lineas.reduce(into: 0) { $0 += $1.importe } }
  var hayLineas: Bool { !lineas.isEmpty }
}

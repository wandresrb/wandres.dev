@ObservableState
struct State: Equatable {
  var nombre = ""
  var cargando = false
  var resultados: [String] = []
}

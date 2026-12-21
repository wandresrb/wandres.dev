@ObservableState
struct State: Equatable {
  var cabecera: Cabecera.State = .init()
  var listado: Listado.State = .init()
}

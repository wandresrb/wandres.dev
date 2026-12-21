@ObservableState
struct State: Equatable {
  var listado: Listado.State = .init()
  @Presents var detalle: Detalle.State?
}

@ObservableState
struct State: Equatable {
  @SharedReader var pendientes: [Tarea]     // carga desde su fuente
  var filtro: Filtro = .todas

  var visibles: [Tarea] {                   // derivar sigue siendo trivial
    pendientes.filter(filtro.admite)
  }
}

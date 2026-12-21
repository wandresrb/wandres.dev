@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    var usuario: Usuario        // copia 1
    var editando = false
  }
}

@Reducer
struct Ajustes {
  @ObservableState
  struct State: Equatable {
    var usuario: Usuario        // copia 2
    var notificacionesActivas = true
  }
}

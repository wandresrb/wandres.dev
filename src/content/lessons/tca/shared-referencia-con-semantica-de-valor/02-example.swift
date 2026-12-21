@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    @Shared var usuario: Usuario     // la caja, no una copia
    var editando = false
  }
}

@Reducer
struct Ajustes {
  @ObservableState
  struct State: Equatable {
    @Shared var usuario: Usuario     // la misma caja
    var notificacionesActivas = true
  }
}

@Reducer
struct App {
  @ObservableState
  struct State: Equatable {
    @Shared var usuario: Usuario
    var perfil: Perfil.State
    var ajustes: Ajustes.State

    init(usuario: Usuario) {
      let compartido = Shared(value: usuario)
      self._usuario = compartido
      self.perfil = Perfil.State(usuario: compartido)
      self.ajustes = Ajustes.State(usuario: compartido)
    }
  }
}

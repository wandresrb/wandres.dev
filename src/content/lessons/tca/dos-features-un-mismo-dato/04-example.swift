@Reducer
struct App {
  @ObservableState
  struct State: Equatable {
    var usuario: Usuario
    var perfil: Perfil.State
    var ajustes: Ajustes.State
  }
}

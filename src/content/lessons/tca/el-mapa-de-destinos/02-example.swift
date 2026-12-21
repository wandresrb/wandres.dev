@Reducer
struct AppCocina {
  @Reducer
  enum Modal {                       // lo global: cambia el contexto entero
    case acceso(Acceso)
    case bienvenida(Bienvenida)
  }

  @Reducer
  enum CaminoExplorar {              // el trayecto recursivo
    case receta(Receta)
    case autor(Autor)
  }

  @ObservableState
  struct State: Equatable {
    var pestana: Pestana = .explorar
    var explorar = Explorar.State()
    var caminoExplorar = StackState<CaminoExplorar.State>()
    var despensa = Despensa.State()
    var perfil = Perfil.State()
    var caminoPerfil = StackState<CaminoPerfil.State>()
    @Presents var modal: Modal.State?
  }

  enum Pestana: Equatable { case explorar, despensa, perfil }

  enum Action {
    case pestanaCambiada(Pestana)
    case explorar(Explorar.Action)
    case caminoExplorar(StackActionOf<CaminoExplorar>)
    case despensa(Despensa.Action)
    case perfil(Perfil.Action)
    case caminoPerfil(StackActionOf<CaminoPerfil>)
    case modal(PresentationAction<Modal.Action>)
    case sesionExpiro
  }
}

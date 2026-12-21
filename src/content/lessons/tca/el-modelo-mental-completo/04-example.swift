@Reducer
struct App {
  @ObservableState
  struct State: Equatable {
    var perfil = Perfil.State()                              // hijo fijo
    var tareas: IdentifiedArrayOf<Tarea.State> = []          // hijos por id
    @Presents var hoja: Hoja.State?                          // hijo opcional
    var ruta = StackState<Ruta.State>()                      // hijos en pila
  }

  var body: some ReducerOf<Self> {
    Scope(state: \.perfil, action: \.perfil) { Perfil() }
    Reduce { state, action in .none }   // solo lo que ningun hijo decide solo
    .forEach(\.tareas, action: \.tareas) { Tarea() }
    .ifLet(\.$hoja, action: \.hoja) { Hoja() }
    .forEach(\.ruta, action: \.ruta) { Ruta() }
  }
}
